import { supabase } from "./supabase";
import type { CitationFormData, GeneratedCitation, StyleKey, SourceType } from "../tools/referencer/Types";
import { generateCitation } from "../tools/referencer/engine/CitationEngine";

// ─── Types ────────────────────────────────────────────────────────────────────

interface DBCitation {
  id: string;           // uuid from Supabase
  user_id: string;
  source_type: string;
  form_data: CitationFormData;
  plain_text: string;
  style: string;
  created_at: string;
}

// ─── Save ─────────────────────────────────────────────────────────────────────

export async function saveCitation(
  userId: string,
  citation: GeneratedCitation,
  style: StyleKey
): Promise<string | null> {
  const { data, error } = await supabase
    .from("citations")
    .insert({
      user_id:     userId,
      source_type: citation.type,
      form_data:   citation.meta,
      plain_text:  citation.plainText,
      style,
    })
    .select("id")
    .single();

  if (error) {
    console.error("[citations] save failed:", error.message);
    return null;
  }
  return data.id as string;
}

// ─── Load ─────────────────────────────────────────────────────────────────────

export async function loadCitations(userId: string): Promise<GeneratedCitation[]> {
  const { data, error } = await supabase
    .from("citations")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[citations] load failed:", error.message);
    return [];
  }

  const rows = data as DBCitation[];

  // Reconstruct GeneratedCitation objects by re-running the engine
  const results: GeneratedCitation[] = [];
  for (const row of rows) {
    const generated = generateCitation(
      row.style as StyleKey,
      row.source_type as SourceType,
      row.form_data
    );
    if (generated) {
      results.push({
        ...generated,
        dbId: row.id,  // Attach the DB uuid so we can delete it later
      });
    }
  }
  return results;
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteCitation(dbId: string): Promise<void> {
  const { error } = await supabase
    .from("citations")
    .delete()
    .eq("id", dbId);

  if (error) {
    console.error("[citations] delete failed:", error.message);
  }
}