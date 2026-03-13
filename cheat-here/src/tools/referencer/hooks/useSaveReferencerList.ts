import { useState, useCallback } from "react";
import { posthog } from "../../../lib/posthog";
import { saveList } from "../../../lib/referenceList";
import type { GeneratedCitation, StyleKey } from "../Types";

export type SaveStatus = "idle" | "saving" | "success" | "error";

export interface SaveListPayload {
  userId:    string;
  listName:  string;
  citations: GeneratedCitation[];
  style:     StyleKey;
}

export interface UseSaveReferenceListReturn {
  status:      SaveStatus;
  savedListId: string | null;
  save:        (payload: SaveListPayload) => Promise<void>;
  reset:       () => void;
}

export function useSaveReferenceList(): UseSaveReferenceListReturn {
  const [status,      setStatus]      = useState<SaveStatus>("idle");
  const [savedListId, setSavedListId] = useState<string | null>(null);

  const save = useCallback(async ({ userId, listName, citations, style }: SaveListPayload) => {
    if (!citations.length) return;
    setStatus("saving");
    setSavedListId(null);

    try {
      const result = await saveList(userId, listName, citations, style);
      if (!result) throw new Error("saveList returned null");
      setSavedListId(result.id);
      setStatus("success");
      posthog.capture("List_Saved", {
        list_id:        result.id,
        list_name:      listName,
        citation_count: citations.length,
        style,
      });
    } catch (err) {
      console.error("[useSaveReferenceList]", err);
      setStatus("error");
      posthog.capture("List_Save_Failed", {
        reason: err instanceof Error ? err.message : "unknown",
      });
    }
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setSavedListId(null);
  }, []);

  return { status, savedListId, save, reset };
}