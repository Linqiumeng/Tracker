"use client";

import { useState, useTransition } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { addCategory, updateCategory, deleteCategory } from "../actions";
import type { Category } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
  categories: Category[];
}

const PRESET_COLORS = [
  { text: "#BA7517", bg: "#FAEEDA" },
  { text: "#888780", bg: "#D3D1C7" },
  { text: "#378ADD", bg: "#B5D4F4" },
  { text: "#D85A30", bg: "#F5C4B3" },
  { text: "#1D9E75", bg: "#9FE1CB" },
  { text: "#7F77DD", bg: "#CECBF6" },
];

function ColorPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (text: string, bg: string) => void;
}) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {PRESET_COLORS.map((c) => (
        <button
          key={c.text}
          type="button"
          onClick={() => onChange(c.text, c.bg)}
          className="h-5 w-5 rounded-full border-2 transition-transform hover:scale-110"
          style={{
            background: c.bg,
            borderColor: value === c.text ? c.text : "transparent",
          }}
        />
      ))}
    </div>
  );
}

function EditRow({
  cat,
  onDone,
}: {
  cat: Category;
  onDone: () => void;
}) {
  const [name, setName] = useState(cat.name);
  const [colorText, setColorText] = useState(cat.color_text);
  const [colorBg, setColorBg] = useState(cat.color_bg);
  const [pending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      await updateCategory(cat.id, { name: name.trim(), color_text: colorText, color_bg: colorBg });
      onDone();
    });
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-neutral-100 p-3">
      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="h-8 text-sm"
      />
      <ColorPicker value={colorText} onChange={(t, b) => { setColorText(t); setColorBg(b); }} />
      <div className="flex gap-2 justify-end">
        <Button size="sm" variant="ghost" onClick={onDone} className="h-7 px-2">
          <X className="h-3.5 w-3.5" />
        </Button>
        <Button size="sm" onClick={save} disabled={pending} className="h-7 px-3 text-xs">
          <Check className="h-3.5 w-3.5 mr-1" /> Save
        </Button>
      </div>
    </div>
  );
}

export function CategoryManager({ open, onClose, categories }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newColorText, setNewColorText] = useState(PRESET_COLORS[0].text);
  const [newColorBg, setNewColorBg] = useState(PRESET_COLORS[0].bg);
  const [adding, startAdd] = useTransition();
  const [deleting, startDelete] = useTransition();

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    startAdd(async () => {
      await addCategory({ name: newName.trim(), color_text: newColorText, color_bg: newColorBg });
      setNewName("");
    });
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="rounded-t-2xl px-6 pb-8 max-h-[80vh] overflow-y-auto">
        <SheetHeader className="mb-4 text-left">
          <SheetTitle className="text-base font-medium">Manage categories</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-2 mb-6">
          {categories.map((cat) =>
            editingId === cat.id ? (
              <EditRow key={cat.id} cat={cat} onDone={() => setEditingId(null)} />
            ) : (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-xl border border-neutral-100 px-3 py-2.5"
              >
                <span
                  className="text-sm font-medium px-2.5 py-0.5 rounded-full"
                  style={{ color: cat.color_text, background: cat.color_bg }}
                >
                  {cat.name}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setEditingId(cat.id)}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-50 transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      startDelete(async () => {
                        await deleteCategory(cat.id);
                      })
                    }
                    disabled={deleting}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>

        <form onSubmit={handleAdd} className="flex flex-col gap-3 border-t border-neutral-100 pt-4">
          <p className="text-xs font-medium text-neutral-500">Add new category</p>
          <Input
            placeholder="Category name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <ColorPicker
            value={newColorText}
            onChange={(t, b) => { setNewColorText(t); setNewColorBg(b); }}
          />
          <Button type="submit" disabled={adding || !newName.trim()} size="sm">
            {adding ? "Adding…" : "Add category"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
