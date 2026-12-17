import { NextResponse } from "next/server";
import { createSupabaseServerClient, getSupabaseConfig } from "@/lib/supabase";
import { resolveAICredentials } from "@/lib/ai";

export async function GET(req: Request) {
  const supabaseCfg = getSupabaseConfig();
  const overrideKey = req.headers.get("x-ai-api-key");
  const overrideProvider = req.headers.get("x-ai-provider");
  const aiCreds = resolveAICredentials(overrideKey, overrideProvider);

  let supabaseTableReady = false;
  let supabaseError: string | null = null;
  let reviewCount = 0;

  if (supabaseCfg.isValid) {
    const supabase = createSupabaseServerClient();
    if (supabase) {
      const { count, error } = await supabase
        .from("performance_reviews")
        .select("id", { count: "exact", head: true });
      if (error) {
        supabaseError = error.message;
      } else {
        supabaseTableReady = true;
        reviewCount = count ?? 0;
      }
    }
  }

  return NextResponse.json({
    supabaseConfigured: supabaseCfg.isValid,
    supabaseTableReady,
    supabaseError,
    reviewCount,
    aiConfigured: Boolean(aiCreds),
    aiProvider: aiCreds ? `${aiCreds.provider} (${aiCreds.model})` : null,
  });
}
