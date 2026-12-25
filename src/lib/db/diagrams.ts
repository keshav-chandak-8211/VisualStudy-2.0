import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Json, VisualType } from "@/types/database";

export async function listDiagrams(userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("diagrams")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}

export async function getDiagram(userId: string, diagramId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("diagrams")
    .select("*")
    .eq("id", diagramId)
    .eq("user_id", userId)
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function createDiagram(
  userId: string,
  input: {
    title: string;
    visualType: VisualType;
    diagram: Json;
    workspaceId?: string | null;
    documentId?: string | null;
  },
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("diagrams")
    .insert({
      user_id: userId,
      workspace_id: input.workspaceId ?? null,
      document_id: input.documentId ?? null,
      title: input.title,
      visual_type: input.visualType,
      diagram: input.diagram,
      current_version: 1,
    })
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function saveDiagramVersion(
  userId: string,
  diagramId: string,
  diagram: Json,
  label?: string,
) {
  const supabase = await createServerSupabaseClient();
  const current = await getDiagram(userId, diagramId);
  if (!current.data) return { data: null, error: current.error ?? "Diagram not found" };

  const nextVersion = current.data.current_version + 1;
  const { error: versionError } = await supabase.from("diagram_versions").insert({
    diagram_id: diagramId,
    user_id: userId,
    version_number: nextVersion,
    label: label ?? null,
    diagram,
  });
  if (versionError) return { data: null, error: versionError.message };

  const { data, error } = await supabase
    .from("diagrams")
    .update({ diagram, current_version: nextVersion })
    .eq("id", diagramId)
    .eq("user_id", userId)
    .select()
    .single();
  if (!error) {
    await supabase
      .from("coverage_reports")
      .update({ stale: true })
      .eq("diagram_id", diagramId)
      .eq("user_id", userId);
  }
  return { data: data ?? null, error: error?.message ?? null };
}

export async function listDiagramVersions(userId: string, diagramId: string) {
  const supabase = await createServerSupabaseClient();
  const owned = await getDiagram(userId, diagramId);
  if (!owned.data) return { data: [], error: owned.error ?? "Diagram not found" };
  const { data, error } = await supabase
    .from("diagram_versions")
    .select("*")
    .eq("diagram_id", diagramId)
    .eq("user_id", userId)
    .order("version_number", { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}
