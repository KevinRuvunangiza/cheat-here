import { supabase } from "./supabase";
import type { GeneratedCitation, StyleKey } from "../tools/referencer/Types";

// ─── Types ────────────────────────────────────────────────────────────────────

/** A citation as persisted inside the jsonb array on the list row */
export interface PersistedCitation {
  type:           string;
  icon:           string;
  html:           string;
  plainText:      string;
  inlineCitation: string;
  style:          StyleKey;
  savedAt:        string;
}

/** Full reference_list row from Supabase */
export interface ReferenceList {
  id:         string;
  user_id:    string;
  name:       string;
  citations:  PersistedCitation[];
  created_at: string;
  updated_at: string;
}

/** Summary shape used in grid cards (no full citations array needed) */
export type ReferenceListSummary = Omit<ReferenceList, "citations"> & {
  citation_count: number;
};

// ─── Internal helpers ─────────────────────────────────────────────────────────

function toSummary(row: ReferenceList): ReferenceListSummary {
  return {
    id:             row.id,
    user_id:        row.user_id,
    name:           row.name,
    citation_count: Array.isArray(row.citations) ? row.citations.length : 0,
    created_at:     row.created_at,
    updated_at:     row.updated_at,
  };
}

// ─── Fetch all lists (summary) ────────────────────────────────────────────────

export async function fetchLists(userId: string): Promise<ReferenceListSummary[]> {
  const { data, error } = await supabase
    .from("reference_lists")
    .select("id, user_id, name, citations, updated_at, created_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) { console.error("[lists] fetchLists:", error.message); return []; }
  return (data as ReferenceList[]).map(toSummary);
}

// ─── Fetch single list with full citations ────────────────────────────────────

export async function fetchList(listId: string): Promise<ReferenceList | null> {
  const { data, error } = await supabase
    .from("reference_lists")
    .select("*")
    .eq("id", listId)
    .single();

  if (error) { console.error("[lists] fetchList:", error.message); return null; }
  return data as ReferenceList;
}

// ─── Create a new empty list ──────────────────────────────────────────────────

export async function createList(userId: string, name: string): Promise<ReferenceListSummary | null> {
  const { data, error } = await supabase
    .from("reference_lists")
    .insert({ user_id: userId, name: name.trim() || "Untitled List", citations: [] })
    .select("*")
    .single();

  if (error) { console.error("[lists] createList:", error.message); return null; }
  return toSummary(data as ReferenceList);
}

// ─── Save a full set of citations as a new named list ─────────────────────────
// Called from the Referencer's "Save List" modal.

export async function saveList(
  userId: string,
  name: string,
  generatedCitations: GeneratedCitation[],
  style: StyleKey
): Promise<ReferenceListSummary | null> {
  const now = new Date().toISOString();

  const persisted: PersistedCitation[] = generatedCitations.map((c) => ({
    type:           c.type,
    icon:           c.icon,
    html:           c.html,
    plainText:      c.plainText,
    inlineCitation: c.inlineCitation,
    style,
    savedAt:        now,
  }));

  const { data, error } = await supabase
    .from("reference_lists")
    .insert({ user_id: userId, name: name.trim() || "Untitled List", citations: persisted, updated_at: now })
    .select("*")
    .single();

  if (error) { console.error("[lists] saveList:", error.message); return null; }
  return toSummary(data as ReferenceList);
}

// ─── Rename a list ────────────────────────────────────────────────────────────

export async function renameList(listId: string, name: string): Promise<boolean> {
  const { error } = await supabase
    .from("reference_lists")
    .update({ name: name.trim() || "Untitled List", updated_at: new Date().toISOString() })
    .eq("id", listId);

  if (error) { console.error("[lists] renameList:", error.message); return false; }
  return true;
}

// ─── Delete an entire list ────────────────────────────────────────────────────

export async function removeList(listId: string): Promise<boolean> {
  const { error } = await supabase
    .from("reference_lists")
    .delete()
    .eq("id", listId);

  if (error) { console.error("[lists] removeList:", error.message); return false; }
  return true;
}

// ─── Remove a single citation by index, write back array ─────────────────────

export async function removeCitationFromList(
  listId: string,
  citationIndex: number
): Promise<PersistedCitation[] | null> {
  const list = await fetchList(listId);
  if (!list) return null;

  const updated = list.citations.filter((_, i) => i !== citationIndex);

  const { error } = await supabase
    .from("reference_lists")
    .update({ citations: updated, updated_at: new Date().toISOString() })
    .eq("id", listId);

  if (error) { console.error("[lists] removeCitationFromList:", error.message); return null; }
  return updated;
}