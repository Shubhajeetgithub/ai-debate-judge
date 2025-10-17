import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { debateId } = await req.json();
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: debate } = await supabase
      .from("debates")
      .select("*, arguments(*)")
      .eq("id", debateId)
      .single();

    if (!debate) throw new Error("Debate not found");

    const sideAArgs = debate.arguments.filter((a: any) => a.side === "side_a");
    const sideBArgs = debate.arguments.filter((a: any) => a.side === "side_b");

    const prompt = `You are an expert debate judge. Evaluate this debate and provide scores and justification.

Topic: ${debate.topic}

Side A Arguments:
${sideAArgs.map((a: any, i: number) => `${i + 1}. ${a.content}`).join("\n\n")}

Side B Arguments:
${sideBArgs.map((a: any, i: number) => `${i + 1}. ${a.content}`).join("\n\n")}

Provide your judgment as JSON with:
- side_a_score (0-100)
- side_b_score (0-100)
- winner ("side_a", "side_b", or null for tie)
- justification (detailed explanation)`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const aiData = await aiResponse.json();
    const judgment = JSON.parse(aiData.choices[0].message.content);

    await supabase.from("ai_judgments").insert({
      debate_id: debateId,
      side_a_score: judgment.side_a_score,
      side_b_score: judgment.side_b_score,
      winner: judgment.winner,
      justification: judgment.justification,
    });

    await supabase.from("debates").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", debateId);

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
