'use server';

/**
 * @fileOverview Implements a fallback mechanism for LLM-based redaction, retrying with
 * different models if the primary LLM fails.
 *
 * - redactWithFallback - A function that handles the redaction process with fallback.
 * - RedactWithFallbackInput - The input type for the redactWithFallback function.
 * - RedactWithFallbackOutput - The return type for the redactWithFallback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RedactWithFallbackInputSchema = z.object({
  documentContent: z
    .string()
    .describe(
      "The document to redact, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  llmSelection: z.enum(['GPT-3.5', 'LLaMA', 'Gemma 2']).default('GPT-3.5').describe('The LLM to use for redaction.'),
  customRedactionRules: z.string().optional().describe('A string of custom redaction rules, separated by newlines.'),
});
export type RedactWithFallbackInput = z.infer<typeof RedactWithFallbackInputSchema>;

const RedactWithFallbackOutputSchema = z.object({
  redactedContent: z.string().describe('The document content with placeholders like [[REDACTED_0]], [[REDACTED_1]], etc.'),
  mappings: z.record(z.string()).describe('A map of numeric indices to their original sensitive values.'),
  llmUsed: z.string().describe('The LLM that was successfully used for redaction.'),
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
  prompt: `You are an AI assistant specializing in redacting Personally Identifiable Information (PII) from documents.
Your task is to identify sensitive information and replace it with unique placeholders.

1. Extract all text from the document.
2. Identify PII (Names, addresses, phone numbers, signatures, IDs).
{{#if customRedactionRules}}
3. Also identify any strings matching these custom rules:
{{{customRedactionRules}}}
{{/if}}

For EVERY piece of sensitive information found:
- Assign it a unique numeric index starting from 0.
- Replace the sensitive text in the document with the placeholder [[REDACTED_N]] where N is the index (e.g., [[REDACTED_0]]).
- Maintain a mapping of the INDEX (as a string) to its original value.

Return a JSON object containing:
- "redactedContent": The full extracted text with [[REDACTED_N]] placeholders.
- "mappings": An object where keys are the NUMERIC INDEX STRINGS (e.g., "0", "1", "2") and values are the original sensitive strings.

Example Mappings Output:
{ "0": "John Doe", "1": "555-0199" }

Document:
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
        const {output} = await redactPrompt({
          ...input,
          llmSelection: llm,
        });
        if (!output) {
          throw new Error('No output from redaction prompt');
        }
        return {
          redactedContent: output.redactedContent,
          mappings: output.mappings,
          llmUsed: llm,
        };
      } catch (error: any) {
        console.error(`Redaction with ${llm} failed:`, error);
        lastError = error;
        currentLlmIndex++;
      }
    }

    throw new Error(`All LLMs failed: ${lastError?.message ?? 'Unknown error'}`);
  }
);
