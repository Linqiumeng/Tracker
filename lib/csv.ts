import type { Expense, Category, WeightLog } from "./types";

export function expensesToCsv(expenses: Expense[]): string {
  const header = "date,name,amount,category,note";
  const rows = expenses.map((e) => {
    const cat = (e.category as Category | null)?.name ?? "";
    const note = (e.note ?? "").replace(/"/g, '""');
    return `${e.date},"${e.name.replace(/"/g, '""')}",${e.amount},"${cat}","${note}"`;
  });
  return [header, ...rows].join("\n");
}

export interface CsvRow {
  date: string;
  name: string;
  amount: number;
  categoryName: string;
  note: string;
}

export function parseCsv(text: string): CsvRow[] {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];

  const rows: CsvRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length < 3) continue;
    const amount = parseFloat(cols[2]);
    if (isNaN(amount)) continue;
    rows.push({
      date: cols[0]?.trim() ?? "",
      name: cols[1]?.trim() ?? "",
      amount,
      categoryName: cols[3]?.trim() ?? "",
      note: cols[4]?.trim() ?? "",
    });
  }
  return rows;
}

// ── weight ────────────────────────────────────────────────────

export function weightLogsToCsv(logs: WeightLog[]): string {
  const header = "date,weight_kg,note";
  const rows = logs.map((l) => {
    const note = (l.note ?? "").replace(/"/g, '""');
    return `${l.date},${l.weight_kg},"${note}"`;
  });
  return [header, ...rows].join("\n");
}

export interface WeightCsvRow {
  date: string;
  weight_kg: number;
  note: string;
}

export function parseWeightCsv(text: string): WeightCsvRow[] {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];

  const rows: WeightCsvRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length < 2) continue;
    const weight_kg = parseFloat(cols[1]);
    if (isNaN(weight_kg)) continue;
    rows.push({
      date: cols[0]?.trim() ?? "",
      weight_kg,
      note: cols[2]?.trim() ?? "",
    });
  }
  return rows;
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}
