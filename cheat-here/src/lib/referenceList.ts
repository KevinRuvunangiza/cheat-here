import { supabase } from "./supabase";
import type { CitationFormData, GeneratedCitation, StyleKey, SourceType } from "../tools/referencer/Types";
import { generateCitation } from "../tools/referencer/engine/CitationEngine";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ReferenceList {
  id:             string;
  user_id:        string;
  name:           string;
  created_at:     string;
  updated_at:     string;
  citation_count: number;
}

export interface ListCitation extends GeneratedCitation {
  dbId:     string;
  style:    StyleKey;
  listId:   string;
  savedAt:  string;
}

// ─── Lists CRUD ───────────────────────────────────────────────────────────────

export async function fetchLists(userId: string): Promise<ReferenceList[]> {
  const { data, error } = await supabase
    .from("reference_lists")
    .select("*, citations(count)")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) { console.error("[lists] fetch:", error.message); return []; }

  return (data as any[]).map((row) => ({
    id:             row.id,
    user_id:        row.user_id,
    name:           row.name,
    created_at:     row.created_at,
    updated_at:     row.updated_at,
    citation_count: row.citations?.[0]?.count ?? 0,
  }));
}

export async function createList(userId: string, name: string): Promise<ReferenceList | null> {
  const { data, error } = await supabase
    .from("reference_lists")
    .insert({ user_id: userId, name: name.trim() || "Untitled List" })
    .select("*")
    .single();

  if (error) { console.error("[lists] create:", error.message); return null; }
  return { ...(data as ReferenceList), citation_count: 0 };
}

export async function renameList(listId: string, name: string): Promise<boolean> {
  const { error } = await supabase
    .from("reference_lists")
    .update({ name: name.trim() || "Untitled List", updated_at: new Date().toISOString() })
    .eq("id", listId);

  if (error) { console.error("[lists] rename:", error.message); return false; }
  return true;
}

export async function removeList(listId: string): Promise<boolean> {
  const { error } = await supabase
    .from("reference_lists")
    .delete()
    .eq("id", listId);

  if (error) { console.error("[lists] delete:", error.message); return false; }
  return true;
}

// ─── Citations within a list ──────────────────────────────────────────────────

export async function fetchListCitations(listId: string): Promise<ListCitation[]> {
  const { data, error } = await supabase
    .from("citations")
    .select("*")
    .eq("list_id", listId)
    .order("created_at", { ascending: false });

  if (error) { console.error("[lists] fetch citations:", error.message); return []; }

  const results: ListCitation[] = [];
  for (const row of data as any[]) {
    const g = generateCitation(
      row.style as StyleKey,
      row.source_type as SourceType,
      row.form_data as CitationFormData
    );
    if (g) {
      results.push({
        ...g,
        dbId:    row.id,
        style:   row.style as StyleKey,
        listId:  row.list_id,
        savedAt: row.created_at,
      });
    }
  }
  return results;
}

export async function removeListCitation(dbId: string): Promise<boolean> {
  const { error } = await supabase
    .from("citations")
    .delete()
    .eq("id", dbId);

  if (error) { console.error("[lists] delete citation:", error.message); return false; }
  return true;
}

// ─── Save a citation into a list ─────────────────────────────────────────────

export async function saveCitationToList(
  userId: string,
  listId: string,
  citation: GeneratedCitation,
  style: StyleKey
): Promise<string | null> {
  // Also bump list updated_at so it floats to top
  await supabase
    .from("reference_lists")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", listId);

  const { data, error } = await supabase
    .from("citations")
    .insert({
      user_id:     userId,
      list_id:     listId,
      source_type: citation.type,
      form_data:   citation.meta,
      plain_text:  citation.plainText,
      style,
    })
    .select("id")
    .single();

  if (error) { console.error("[lists] save citation:", error.message); return null; }
  return (data as any).id as string;
}