import { useCallback, useEffect, useRef, useState } from "react";

type SaveStatus = "saved" | "saving" | "unsaved" | "error";

interface UseAutosaveOptions {
  saveContent: (content: string) => Promise<void>;
  saveTitle: (title: string) => Promise<void>;
  initialContent: string;
  initialTitle: string;
  delay?: number;
}

interface UseAutosaveReturn {
  saveStatus: SaveStatus;
  title: string;
  setTitle: (t: string) => void;
  saveContent: (content: string) => void;
}

export function useAutosave({
  saveContent,
  saveTitle,
  initialContent,
  initialTitle,
  delay = 2000,
}: UseAutosaveOptions): UseAutosaveReturn {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [title, setTitleState] = useState(initialTitle);
  const contentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  const saveContentDebounced = useCallback(
    (content: string) => {
      setSaveStatus("unsaved");
      if (contentTimerRef.current) clearTimeout(contentTimerRef.current);
      contentTimerRef.current = setTimeout(async () => {
        if (!isMountedRef.current) return;
        setSaveStatus("saving");
        try {
          await saveContent(content);
          if (isMountedRef.current) setSaveStatus("saved");
        } catch {
          if (isMountedRef.current) setSaveStatus("error");
        }
      }, delay);
    },
    [saveContent, delay]
  );

  const setTitle = useCallback(
    (newTitle: string) => {
      setTitleState(newTitle);
      setSaveStatus("unsaved");
      if (titleTimerRef.current) clearTimeout(titleTimerRef.current);
      titleTimerRef.current = setTimeout(async () => {
        if (!isMountedRef.current) return;
        setSaveStatus("saving");
        try {
          await saveTitle(newTitle);
          if (isMountedRef.current) setSaveStatus("saved");
        } catch {
          if (isMountedRef.current) setSaveStatus("error");
        }
      }, delay);
    },
    [saveTitle, delay]
  );

  // Flush timers on unmount
  useEffect(() => {
    return () => {
      if (contentTimerRef.current) clearTimeout(contentTimerRef.current);
      if (titleTimerRef.current) clearTimeout(titleTimerRef.current);
    };
  }, []);

  void initialContent; // used by caller to initialise editor state

  return { saveStatus, title, setTitle, saveContent: saveContentDebounced };
}
