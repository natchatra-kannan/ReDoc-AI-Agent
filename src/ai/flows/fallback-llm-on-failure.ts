'use server';

/**
 * @fileOverview Implements a fallback mechanism for LLM-based redaction.
 * Standardizes placeholders to [[REDACTED_N]] and keys to simple numeric strings.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RedactWithFallbackInputSchema = z.object({
  documentContent: z
    .string()
    .describe(
      "The document to redact, as a data URI that must include a MIME type and use Base64 encoding."
    ),
  llmSelection: z.enum(['GPT-3.5', 'LLaMA', 'Gemma 2']).default('GPT-3.5'),
  customRedactionRules: z.string().optional(),
});
export type RedactWithFallbackInput = z.infer<typeof RedactWithFallbackInputSchema>;

const RedactWithFallbackOutputSchema = z.object({
  redactedContent: z.string().describe('The document content with placeholders like [[REDACTED_0]], [[REDACTED_1]], etc.'),
  mappings: z.record(z.string()).describe('A map where keys are strictly the index (e.g., "0", "1") and values are original text.'),
  llmUsed: z.string(),
});
export type RedactWithFallbackOutput = z.infer<typeof RedactWithFallbackOutputSchema>;

export async function redactWithFallback(input: RedactWithFallbackInput): Promise<RedactWithFallbackOutput> {
  return redactWithFallbackFlow(input);
}

const redactPrompt = ai.definePrompt({
  name: 'redactPrompt',
  input: {schema: RedactWithFallbackInputSchema},
  output: {
    schema: z.object({ 
      redactedContent: z.string(),
      mappings: z.record(z.string())
    }) 
  },
  system: `You are a high-security document redaction expert. 
Your goal is to extract ALL text from a document and redact Personally Identifiable Information (PII).

STRICT OUTPUT RULES:
1. Identify all PII (Names, Emails, Phone Numbers, Addresses, IDs, Signatures).
2. For each unique piece of PII found, assign it a numeric index (0, 1, 2...).
3. Replace the PII in the text with [[REDACTED_N]] where N is that index.
4. Populate the "mappings" object where the KEY is the string index (e.g., "0") and the VALUE is the original sensitive text.
5. If the same name appears multiple times, use the same index.

Example Mapping: { "0": "John Doe", "1": "555-0101" }`,
  prompt: `
{{#if customRedactionRules}}
ADDITIONAL REDACTION RULES:
{{{customRedactionRules}}}
{{/if}}

Process this document:
{{media url=documentContent}}
`,
});

const redactWithFallbackFlow = ai.defineFlow(
  {
    name: 'redactWithFallbackFlow',
    inputSchema: RedactWithFallbackInputSchema,
    outputSchema: RedactWithFallbackOutputSchema,
  },
  async input => {
    const llms = ['GPT-3.5', 'LLaMA', 'Gemma 2'];
    let currentLlmIndex = llms.indexOf(input.llmSelection);
    if (currentLlmIndex === -1) currentLlmIndex = 0;

    let lastError: Error | null = null;

    while (currentLlmIndex < llms.length) {
      const llm = llms[currentLlmIndex] as 'GPT-3.5' | 'LLaMA' | 'Gemma 2';
      try {
        const {output} = await redactPrompt(input);
        if (!output) throw new Error('No output from AI');

        return {
          redactedContent: output.redactedContent,
          mappings: output.mappings,
          llmUsed: llm,
        };
      } catch (error: any) {
        lastError = error;
        currentLlmIndex++;
      }
    }

    throw new Error(`Redaction failed: ${lastError?.message}`);
  }
);
