"use server";

import { processUnifiedRedaction } from "@/ai/flows/unified-redaction-flow";
import { z } from "zod";

const LlmEnum = z.enum(["GPT-3.5", "LLaMA", "Gemma 2"]);

type RedactActionResult = {
  success: boolean;
  redactedContent?: string;
  mappings?: Record<string, string>;
  summary?: string;
  anonymizationReport?: { category: string; count: number }[];
  error?: string;
  documentId?: string;
};

export async function redactDocument(formData: FormData): Promise<RedactActionResult> {
  const file = formData.get("file") as File;
  const llm = formData.get("llm") as string;
  const userId = formData.get("userId") as string | null;
  const generateSummary = formData.get("generateSummary") === "true";
  const generateReport = formData.get("generateAnonymizationReport") === "true";
  const customRedactionRules = formData.get("customRedactionRules") as string | null;

  if (!file) {
    return { success: false, error: "No file provided." };
  }

  try {
    const buffer = await file.arrayBuffer();
    const dataURI = `data:${file.type};base64,${Buffer.from(buffer).toString("base64")}`;

    const docRefId = userId ? `fake-doc-${Date.now()}` : undefined;

    // Use the unified flow to handle everything in ONE request
    const result = await processUnifiedRedaction({
      documentDataUri: dataURI,
      generateSummary: generateSummary && !!userId,
      generateReport: generateReport && !!userId,
      customRedactionRules: customRedactionRules ?? undefined,
    });
    
    return {
      success: true,
      redactedContent: result.redactedContent,
      mappings: result.mappings,
      summary: result.summary,
      anonymizationReport: result.report,
      documentId: docRefId,
    };
  } catch (e: any) {
    console.error("Redaction Error:", e);
    return { success: false, error: e.message || "An unexpected error occurred during redaction." };
  }
}
