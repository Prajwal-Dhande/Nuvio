import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

interface AIRequestBody {
  prompt?: string;
  sourceFilter?: string;
  contextSummary?: string;
  userName?: string;
  userRole?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AIRequestBody;
    const prompt = (body.prompt ?? "").trim();
    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const openAiKey = process.env.OPENAI_API_KEY?.trim();

    if (!geminiKey && !openAiKey) {
      return NextResponse.json({ mode: "local" });
    }

    const systemPrompt = [
      `You are Nuvio AI, a concise, accurate workspace assistant for ${body.userName || "the user"} (${body.userRole || "member"}).`,
      `Answer ONLY using the real workspace snapshot below plus general productivity reasoning. Do not invent fake tasks, people, or dates.`,
      `Source filter: ${body.sourceFilter || "All sources"}.`,
      `Keep replies practical, structured, and crisp with short bullet points where helpful.`,
      "",
      "LIVE WORKSPACE SNAPSHOT:",
      (body.contextSummary || "No records currently in workspace.").slice(0, 8000),
    ].join("\n");

    if (geminiKey) {
      const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.35, maxOutputTokens: 600 },
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text =
          data.candidates?.[0]?.content?.parts
            ?.map((p) => p.text ?? "")
            .join("")
            .trim() ?? "";
        if (text) {
          return NextResponse.json({ mode: "llm", provider: "gemini", text });
        }
      }
    }

    if (openAiKey) {
      const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.35,
          max_tokens: 600,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const text = data.choices?.[0]?.message?.content?.trim() ?? "";
        if (text) {
          return NextResponse.json({ mode: "llm", provider: "openai", text });
        }
      }
    }

    return NextResponse.json({ mode: "local" });
  } catch {
    return NextResponse.json({ mode: "local" });
  }
}
