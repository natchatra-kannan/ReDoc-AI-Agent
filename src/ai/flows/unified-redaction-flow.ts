'use server';
/**
 * @fileOverview A unified flow that handles redaction, summarization, and reporting in a single AI call.
 * This optimizes API usage and helps avoid quota limits.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UnifiedRedactionInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe("The document as a data URI (Base64)."),
  customRedactionRules: z.string().optional(),
  generateSummary: z.boolean().default(false),
  generateReport: z.boolean().default(false),
});
export type UnifiedRedactionInput = z.infer<typeof UnifiedRedactionInputSchema>;

const UnifiedRedactionOutputSchema = z.object({
  redactedContent: z.string().describe('The document with [REDACTED] tokens.'),
  summary: z.string().optional().describe('Concise one-line summary.'),
  report: z.array(z.object({
    category: z.string(),
    count: z.number()
  })).optional().describe('PII detection statistics.'),
});
export type UnifiedRedactionOutput = z.infer<typeof UnifiedRedactionOutputSchema>;

export async function processUnifiedRedaction(input: UnifiedRedactionInput): Promise<UnifiedRedactionOutput> {
  return unifiedRedactionFlow(input);
}

const unifiedPrompt = ai.definePrompt({
  name: 'unifiedPrompt',
  input: {schema: UnifiedRedactionInputSchema},
  output: {schema: UnifiedRedactionOutputSchema},
  system: `You are a high-security Privacy Compliance Officer.
Your task is to analyze the document and perform three actions:
1. REDACTION: Identify ALL PII (Names, IDs, Phone, Addresses, Emails, Signatures). 
2. REPLACEMENT: Replace EVERY instance of PII with the literal string [REDACTED].
3. SUMMARY: If generateSummary is true, provide a one-line summary of the content.
4. REPORT: If generateReport is true, count total occurrences of PII by category.

STRICT RULES:
- Do NOT use unique indices like [REDACTED_1]. Use only [REDACTED].
- Ensure the redactedContent is the FULL text extracted from the document.
- If no PII is found, return the original text as redactedContent.
- Maintain the original document's structure and layout as much as possible in the text output.`,
  prompt: `
{{#if customRedactionRules}}
CUSTOM RULES:
{{{customRedactionRules}}}
{{/if}}

PROCESS THIS DOCUMENT:
{{media url=documentDataUri}}

Generate summary: {{generateSummary}}
Generate report: {{generateReport}}
`,
});

const unifiedRedactionFlow = ai.defineFlow(
  {
    name: 'unifiedRedactionFlow',
    inputSchema: UnifiedRedactionInputSchema,
    outputSchema: UnifiedRedactionOutputSchema,
  },
  async input => {
    const {output} = await unifiedPrompt(input);
    if (!output) {
      throw new Error('The AI model failed to generate a response. Please check your API key and quota.');
    }
    return output;
  }
);
