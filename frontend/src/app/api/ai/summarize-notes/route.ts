import { NextResponse } from "next/server";
import { requireAuth, requireRole } from "@/auth";

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    requireRole(user, "doctor", "nurse", "tenant_admin", "super_admin");
    const body = await req.json();

    const systemMsg =
      "You are a senior clinician assistant. Given SOAP consultation notes, produce a concise, professional clinical summary (max 180 words) with sections: Impression, Key Findings, Plan, Follow-up. Use bullet points where helpful. Never fabricate values.";
    const prompt = `Chief Complaint: ${body.chief_complaint ?? ""}

Subjective: ${body.subjective ?? ""}

Objective: ${body.objective ?? ""}

Vitals: ${JSON.stringify(body.vitals ?? {})}

Assessment: ${body.assessment ?? ""}

Diagnoses: ${(body.diagnoses ?? []).map((d: any) => d.label).join(", ") || "N/A"}

Plan: ${body.plan ?? ""}

Prescriptions: ${(body.prescriptions ?? []).map((p: any) => `${p.drug} ${p.dose ?? ""}`).join("; ") || "None"}

Generate the clinical summary now.`;

    const apiKey = process.env.EMERGENT_LLM_KEY;
    if (!apiKey) {
      // Graceful fallback demo summary
      const fallback = `Impression:\n• Working impression based on the SOAP entry above.\n\nKey Findings:\n• Chief complaint: ${body.chief_complaint || "—"}\n• Assessment: ${body.assessment || "—"}\n\nPlan:\n• ${body.plan || "As documented"}\n\nFollow-up:\n• Reassess in 3-5 days or sooner if symptoms worsen.`;
      return NextResponse.json({ summary: fallback, fallback: true });
    }

    const r = await fetch("https://integrations.emergentagent.com/v1/llm/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
      body: JSON.stringify({
        provider: "gemini",
        model: "gemini-3-flash-preview",
        system: systemMsg,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!r.ok) {
      const text = await r.text();
      return NextResponse.json({ error: `LLM upstream: ${text.slice(0, 200)}` }, { status: 502 });
    }
    const data = await r.json();
    const summary = data?.content ?? data?.text ?? data?.message?.content ?? "";
    return NextResponse.json({ summary });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
