import type { z } from "zod";

export function extractJsonObject(text: string) {
  const cleaned = text
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first === -1 || last === -1 || last <= first) throw new Error("No JSON object found");
    return JSON.parse(cleaned.slice(first, last + 1));
  }
}

export function parseWithSchema<T>(schema: z.ZodSchema<T>, text: string): T {
  const parsed = extractJsonObject(text);
  return schema.parse(parsed);
}

export function assistantText(data: unknown) {
  if (!data || typeof data !== "object" || !("choices" in data)) return "";
  const choices = (data as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || !choices[0] || typeof choices[0] !== "object") return "";
  const message = (choices[0] as { message?: unknown }).message;
  if (!message || typeof message !== "object") return "";
  const content = (message as { content?: unknown }).content;
  return typeof content === "string" ? content : "";
}

export function stableId(prefix: string, index: number) {
  return `${prefix}-${index + 1}`;
}
