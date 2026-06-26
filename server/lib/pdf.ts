const MAX_PDF_BYTES = 5 * 1024 * 1024;
const MAX_PDF_CHARS = 12_000;

export async function extractPdfText(file: File | null) {
  if (!file) return { text: "", warning: null as string | null };
  if (file.size > MAX_PDF_BYTES) {
    return { text: "", warning: "PDF was larger than 5MB, so Coursify ignored it." };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const pdfParse = (await import("pdf-parse")).default;
    const result = await pdfParse(buffer);
    const text = (result.text ?? "").replace(/\s+/g, " ").trim();
    return {
      text: text.slice(0, MAX_PDF_CHARS),
      warning:
        text.length > MAX_PDF_CHARS
          ? "PDF text was shortened before sending to Agnes."
          : null,
    };
  } catch {
    return {
      text: "",
      warning: "Coursify could not extract text from the PDF, so it continued goal-only.",
    };
  }
}
