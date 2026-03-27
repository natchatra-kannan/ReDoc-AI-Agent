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
  redactedContent: z.string().describe('The document with placeholders like [[REDACTED_0]].'),
  mappings: z.record(z.string()).describe('Map of numeric indices to original text.'),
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
1. REDACTION: Identify ALL PII. Replace with [[REDACTED_N]] where N is a unique numeric index.
2. MAPPINGS: Create a map where keys are the numeric index (e.g. "0") and values are the original text.
3. SUMMARY: If requested, provide a one-line summary.
4. REPORT: If requested, count occurrences of PII by category (Name, ID, Phone, etc).

STRICT RULES:
- If the same PII appears multiple times, use the same index.
- Ensure the redactedContent is the FULL text of the document.`,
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
      throw new Error('Failed to process document with AI.');
    }
    return output;
  }
);
