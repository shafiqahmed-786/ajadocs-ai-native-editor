"use client";

import { useEffect, useRef, useCallback } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useEditorStore } from "../../store/editor.store";
import { fetchDocument, saveDocument } from "../../services/document.api";
import { EditorState } from "lexical";
import { debounce } from "../../utils/debounce";

export default function PersistencePlugin(): null {
  const [editor] = useLexicalComposerContext();
  const { documentId, version, setVersion } = useEditorStore();
  const abortControllerRef = useRef<AbortController | null>(null);

  const saveContent = useCallback(
    async (json: any, currentVersion: number) => {
      // Cancel previous save request if still pending
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new AbortController for this save
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      try {
        const updated = await saveDocument(
          {
            documentId,
            content: json,
            version: currentVersion,
          },
          { signal: abortController.signal }
        );

        setVersion(updated.version);
      } catch (error: any) {
        if (error.name !== "AbortError") {
          console.error("Save failed:", error);
        }
      } finally {
        abortControllerRef.current = null;
      }
    },
    [documentId, setVersion]
  );

  // Debounced save function
  const debouncedSave = useCallback(
    debounce((json: any, currentVersion: number) => {
      saveContent(json, currentVersion);
    }, 1000),
    [saveContent]
  );

  useEffect(() => {
    const load = async () => {
      const doc = await fetchDocument(documentId);
      if (!doc) return;

      const parsed = editor.parseEditorState(JSON.stringify(doc.content));
      editor.setEditorState(parsed);
      setVersion(doc.version);
    };

    void load();
  }, [editor, documentId, setVersion]);

  useEffect(() => {
    return editor.registerUpdateListener(
      ({ editorState }: { editorState: EditorState }) => {
        const json = editorState.toJSON();
        debouncedSave(json, version);
      }
    );
  }, [editor, version, debouncedSave]);

  // Flush pending save on page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (abortControllerRef.current) {
        // Allow the pending save to complete
        abortControllerRef.current = null;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  return null;
}