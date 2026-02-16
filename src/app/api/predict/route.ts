import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require("pdf-parse");

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OpenAI API key is not configured." },
      { status: 500 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("cv") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    let cvText: string;

    if (file.type === "application/pdf") {
      const buffer = Buffer.from(await file.arrayBuffer());
      const pdfData = await pdfParse(buffer);
      cvText = pdfData.text;
    } else {
      cvText = await file.text();
    }

    if (!cvText.trim()) {
      return NextResponse.json(
        { error: "Could not extract text from the uploaded file." },
        { status: 400 }
      );
    }

    // Truncate to avoid token limits
    const truncated = cvText.slice(0, 6000);

    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a career futurist. Given a person's CV, generate:
1. A short motivational headline (one sentence, inspiring).
2. A 5-year career prediction summary (3-4 paragraphs covering likely career trajectory, skills growth, potential roles, and industry trends relevant to them).

Respond in JSON format exactly like this:
{
  "headline": "...",
  "prediction": "..."
}`,
        },
        {
          role: "user",
          content: `Here is my CV:\n\n${truncated}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
      max_tokens: 1000,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "No response from AI." },
        { status: 500 }
      );
    }

    const result = JSON.parse(content);
    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("Prediction error:", err);
    const message = err instanceof Error ? err.message : "Something went wrong.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
