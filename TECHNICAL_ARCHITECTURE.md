# ReDoc Technical Architecture Document

This document provides a detailed technical breakdown of the ReDoc privacy-first redaction platform for expert review.

## 1. Models Used
*   **Primary Model**: `gemini-1.5-flash`
*   **Version**: Stable Release (Current)
*   **Provider**: Google (via Google AI SDK)
*   **Type**: Pretrained Foundation Model.
*   **Training Status**: No custom training or fine-tuning was performed within this project.
*   **Base Training**: Trained by Google on a massive multimodal corpus (text, code, images, video) using transformer architectures and RLHF (Reinforcement Learning from Human Feedback).

## 2. Algorithms & Core Logic
*   **OCR Preprocessing**: 
    - **Implementation**: Native Multimodal Processing.
    - **Logic**: Gemini 1.5 Flash performs internal spatial analysis and character recognition directly on the `MediaPart` (Base64) input. No third-party OCR library (like Tesseract) is used.
*   **PII Detection**: 
    - **Algorithm**: Transformer-based Zero-Shot Inference.
    - **Logic**: Implemented via natural language instructions in the `redactPrompt` (see `src/ai/flows/fallback-llm-on-failure.ts`). It identifies entities based on semantic context rather than static regex patterns.
*   **Redaction Masking**: 
    - **Logic**: The AI is instructed to replace identified entities with the literal string `[REDACTED]`.
    - **Visual Masking**: The frontend (`src/components/redaction-workflow.tsx`) uses a regex replacement to wrap `[REDACTED]` in a CSS-styled span (`.redacted-pii`) which applies a backdrop-blur effect.
*   **Scoring/Thresholds**: Handled internally by the LLM's probability distributions. We use a "Strict Privacy" instruction set to prioritize a low false-negative rate.

## 3. Agent Architecture
*   **Folder Structure**: All AI logic resides in `src/ai/flows/`.
*   **Entry Point**: `src/actions/redact.ts` -> `redactDocument()` (Next.js Server Action).
*   **Trigger**: User-initiated file upload event from `src/components/redaction-workflow.tsx`.
*   **Agent Modules**:
    1.  **Redaction Agent**: `src/ai/flows/fallback-llm-on-failure.ts` -> `redactWithFallback()`.
    2.  **Summary Agent**: `src/ai/flows/summarize-content.ts` -> `summarizeContent()`.
    3.  **Report Agent**: `src/ai/flows/anonymization-report.ts` -> `generateAnonymizationReport()`.
*   **Orchestration**: The `redactDocument` Server Action orchestrates these agents in parallel using `Promise.all()`.

## 4. Training Information
*   **Project Training**: None.
*   **Basis**: All functionality is derived from **Pretrained Foundation Models** provided by Google.

## 5. APIs and External Services
*   **API**: Google Generative AI (`@genkit-ai/google-genai`).
*   **Endpoint**: `ai.generate` (internal to Genkit).
*   **Payload**: `MediaPart` (Base64 Data URI) + `TextPart` (Instructions).
*   **Response**: Structured JSON via Zod schemas.

## 6. Data Flow Pipeline
1.  **Upload**: `RedactionWorkflow.tsx` captures the file.
2.  **Transmission**: File converted to Base64 and sent to `redactDocument` Server Action.
3.  **Inference (OCR + Detection)**: `redactWithFallback` sends the payload to Gemini.
4.  **Redaction**: Gemini returns the text with `[REDACTED]` tokens.
5.  **Reporting**: Parallel agents generate a one-line summary and a PII count report.
6.  **Display**: Frontend renders the result with CSS-based glass-blur masking.

## 7. Security & Privacy
*   **Storage**: **Stateless execution**. No persistent storage (No DB/Bucket storage for documents).
*   **Encryption**: TLS 1.3 in transit.
*   **Memory**: Ephemeral processing in Node.js server memory.
*   **Logging**: Only operation metadata (success/failure) is logged; **no document content** is ever stored or logged.

## 8. Dataset Origin
*   **Pretrained Data**: General-purpose multimodal corpus (Web, Books, Code).
*   **PII Capability**: Learned through exposure to diverse document types (invoices, resumes, IDs) in the training corpus.

## 9. Parameter Configuration
*   **Temperature**: `1.0` (Balanced for creative summary and strict redaction).
*   **Max Tokens**: Default (4,096).
*   **Safety Filters**: Configured via Genkit defaults to prevent generation of harmful content.

## 10. Limitations
*   **Ambiguity**: Extremely low-quality scans may lead to missed PII.
*   **Context**: 100+ page documents may require chunking for optimal performance.
