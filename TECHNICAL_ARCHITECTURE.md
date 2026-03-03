# ReDoc Technical Architecture Document

This document provides a detailed technical breakdown of the ReDoc privacy-first redaction platform for expert review.

## 1. Models Used
*   **Primary Model**: `gemini-1.5-flash`
*   **Version**: Stable Release (Current)
*   **Provider**: Google (via Google AI SDK / Genkit)
*   **Type**: **Pretrained Foundation Model**.
*   **Training Status**: No custom training, fine-tuning, or transfer learning was performed within this project.
*   **Documentation**: [Google Gemini API Documentation](https://ai.google.dev/gemini-api/docs/models/gemini)

## 2. Algorithms & Core Logic
*   **OCR Preprocessing**: 
    - **Implementation**: Native Multimodal Processing.
    - **Logic**: Gemini 1.5 Flash performs internal spatial analysis and character recognition directly on the `MediaPart` (Base64) input. No third-party OCR library (like Tesseract) is used.
*   **PII Detection**: 
    - **Algorithm**: Transformer-based Zero-Shot Inference.
    - **Logic**: Implemented via natural language instructions in the `redactPrompt`. It identifies entities based on semantic context rather than static regex patterns.
*   **Redaction Masking**: 
    - **Logic**: The AI is instructed to replace identified entities with the literal string `[REDACTED]`.
    - **Visual Masking**: The frontend (`src/components/redaction-workflow.tsx`) uses a regex replacement to wrap `[REDACTED]` in a CSS-styled span (`.redacted-pii`) which applies a backdrop-blur effect.
*   **Scoring/Thresholds**: Handled internally by the LLM's probability distributions. We use a "Strict Privacy" instruction set to prioritize a low false-negative rate.

## 3. Agent Architecture
*   **Folder Structure**: All AI logic resides in `src/ai/flows/`.
*   **Entry Point**: `src/actions/redact.ts` -> `redactDocument()` (Next.js Server Action).
*   **Trigger**: User-initiated file upload event from the UI.
*   **Agent Modules**:
    1.  **Redaction Agent**: `src/ai/flows/fallback-llm-on-failure.ts` -> `redactWithFallback()`.
    2.  **Summary Agent**: `src/ai/flows/summarize-content.ts` -> `summarizeContent()`.
    3.  **Report Agent**: `src/ai/flows/anonymization-report.ts` -> `generateAnonymizationReport()`.
*   **Orchestration**: The `redactDocument` Server Action orchestrates these agents using `Promise.all()` for parallel execution.

## 4. Training Information
*   **Project-Specific Training**: **NONE**.
*   **Basis**: This project operates as a **Zero-Shot Inference Engine**. It does not possess a local training script, local weights, or a custom loss function. 
*   **Hyperparameters**: Standard inference parameters (Temperature: 1.0) are used during API calls. No training hyperparameters (learning rate, batch size, etc.) exist in the codebase.

## 5. APIs and External Services
*   **API**: Google Generative AI via `@genkit-ai/google-genai`.
*   **Endpoint**: `ai.generate` (internal to Genkit).
*   **Payload**: `MediaPart` (Base64 Data URI) + `TextPart` (System Instructions).
*   **Response**: Structured JSON via Zod schemas.

## 6. Data Flow Pipeline
1.  **Upload**: `RedactionWorkflow.tsx` captures the file.
2.  **Transmission**: File converted to Base64 and sent to `redactDocument` Server Action.
3.  **Inference (OCR + Detection)**: `redactWithFallback` sends the payload to Gemini.
4.  **Redaction**: Gemini returns the text with `[REDACTED]` tokens.
5.  **Reporting**: Parallel agents generate a one-line summary and a PII count report.
6.  **Display**: Frontend renders the result with CSS-based glass-blur masking.

## 7. Security & Privacy
*   **Storage**: **Stateless execution**. No persistent storage for uploaded documents.
*   **Encryption**: TLS 1.3 in transit.
*   **Memory**: Ephemeral processing in Node.js server memory.
*   **Logging**: Only operation metadata (success/failure) is logged; **no document content** is ever stored or logged.

## 8. Dataset Origin
*   **Pretrained Data**: General-purpose multimodal corpus (Web, Books, Code, Documents) provided by Google.
*   **Capability Origin**: The model's ability to recognize PII is an emergent property of its large-scale pretraining on diverse document types (invoices, resumes, contracts, etc.).

## 9. Parameter Configuration
*   **Temperature**: `1.0` (Balanced for creative summary and strict redaction).
*   **Max Tokens**: 4,096.
*   **Detection Categories**: Names, Addresses, Phone Numbers, Signatures, IDs.

## 10. Limitations
*   **Ambiguity**: Extremely low-quality scans or complex handwritten text may lead to missed PII.
*   **False Negatives**: As a probabilistic system, there is a non-zero risk of missing PII in highly unique contexts.
*   **Bias**: Performance may vary based on the language and formatting of the input document.