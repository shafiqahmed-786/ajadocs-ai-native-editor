"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { DocumentWithOwner } from "@/types";

interface EditorShellProps {
  document: DocumentWithOwner;
  userId: string;
}

export function EditorShell({ document, userId }: EditorShellProps) {
  const router = useRouter();
  const [title, setTitle] = useState(document.title);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");

  const isOwner = document.userPermission === "owner";
  const canEdit = isOwner || document.userPermission === "editor";

  const saveTitle = useCallback(async (newTitle: string) => {
    if (!canEdit) return;
    setSaveStatus("saving");
    setSaving(true);
    try {
      const res = await fetch(`/api/documents/${document.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      if (!res.ok) throw new Error();
      setSaveStatus("saved");
    } catch {
      toast.error("Failed to save title");
      setSaveStatus("unsaved");
    } finally {
      setSaving(false);
    }
  }, [document.id, canEdit]);

  async function handleDelete() {
    if (!isOwner) return;
    if (!confirm("Delete this document? This cannot be undone.")) return;
    const res = await fetch(`/api/documents/${document.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/dashboard");
    } else {
      toast.error("Failed to delete document");
    }
  }

  async function handleDuplicate() {
    const res = await fetch(`/api/documents/${document.id}/duplicate`, { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      toast.success("Document duplicated");
      router.push(`/documents/${data.data.id}`);
    } else {
      toast.error("Failed to duplicate document");
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => router.push("/dashboard")}
            className="text-muted-foreground hover:text-foreground transition-colors text-sm shrink-0"
          >
            ← Dashboard
          </button>
          <span className="text-border">|</span>
          <input
            type="text"
            value={title}
            readOnly={!canEdit}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={(e) => saveTitle(e.target.value)}
            className="bg-transparent text-sm font-medium text-foreground min-w-0 flex-1 outline-none border-b border-transparent focus:border-border transition-colors truncate"
            placeholder="Untitled"
          />
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Save status */}
          <span className="text-xs text-muted-foreground">
            {saveStatus === "saving" ? "Saving…" : saveStatus === "saved" ? "Saved" : "Unsaved"}
          </span>

          {/* Permission badge */}
          <span className="text-xs text-muted-foreground border border-border rounded-full px-2 py-0.5 capitalize">
            {document.userPermission}
          </span>

          {/* Actions */}
          <button
            onClick={handleDuplicate}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Duplicate
          </button>
          {isOwner && (
            <button
              onClick={handleDelete}
              className="text-xs text-destructive hover:opacity-70 transition-opacity"
            >
              Delete
            </button>
          )}
        </div>
      </header>

      {/* Editor area */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-10">
        <div className="prose prose-sm dark:prose-invert max-w-none">
          {/* Editor content rendered here — wire in your Tiptap/EditorProvider */}
          <p className="text-muted-foreground text-sm">
            {canEdit ? "Editor ready — connect your Tiptap EditorProvider here." : "You have view-only access to this document."}
          </p>
          <pre className="text-xs text-muted-foreground bg-muted p-4 rounded-lg mt-4 overflow-auto">
            {JSON.stringify(JSON.parse(document.content || "{}"), null, 2)}
          </pre>
        </div>
      </main>
    </div>
  );
}
