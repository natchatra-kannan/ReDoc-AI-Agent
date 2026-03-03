# ReDoc Technical Architecture Document

This document provides a detailed technical breakdown of the ReDoc privacy-first redaction platform for expert review.

## 1. Models Used
*   **Primary Model**: `gemini-1.5-flash`
*   **Version**: Stable Release (Current)
*   **Provider**: Google (via Google AI SDK)
*   **Training Status**: Pretrained. No custom fine-tuning or training was performed within this project.
*   **Base Training**: The model was trained by Google on a massive multimodal corpus (text, code, images, video) using advanced transformer architectures and aligned using Reinforcement Learning from Human Feedback (RLHF).

## 2. Algorithms Used
*   **PII Detection**: **Transformer-based Zero-Shot Inference**. Instead of relying on static Regular Expressions (Regex) or Named Entity Recognition (NER) models with fixed labels, ReDoc utilizes the Large Language Model's semantic understanding to identify PII based on context.
*   **Preprocessing**: ReDoc uses **Multimodal Context Processing**. Since Gemini 1.5 Flash is natively multimodal, images and PDFs are passed as media parts, allowing the model to perform internal OCR (Optical Character Recognition) and spatial analysis simultaneously with text extraction.
*   **Scoring Logic**: Confidence scoring is handled internally by the LLM's probability distributions. The system uses a "Strict Privacy" instruction set in the prompt to minimize false negatives.

## 3. Agent Architecture
*   **Implementation**: Implemented as **Genkit Flows** located in `src/ai/flows/*.ts`.
*   **Execution Environment**: These flows run in **Node.js (Server-side)** within Next.js Server Actions.
*   **Trigger Mechanism**: Triggered by a **File Upload event** from the client-side `RedactionWorkflow.tsx` component calling the `redactDocument` Server Action.
*   **Topology**: A **Modular Multi-Flow System**. While it appears as a single action to the user, the system orchestrates three distinct flows:
    1.  `redactPiiAndDisplayContentFlow`: The core redaction agent.
    2.  `summarizeContentFlow`: The abstractive summarization agent.
    3.  `anonymizationReportFlow`: The analytical reporting agent.
*   **Orchestration**: Managed via **Genkit**, which handles state, retries, and model fallback logic.

## 4. Training Information
*   **Training**: No model training or fine-tuning was performed in this project.
*   **Basis**: All AI functionality is based on **Pretrained Foundation Models**.
*   **Instruction Tuning**: We utilize **Prompt Engineering** to define the behavior of the agents at runtime.

## 5. APIs and External Services
*   **API**: Google Generative AI (via `@genkit-ai/google-genai`).
*   **Endpoint**: `generate` / `streamGenerate`.
*   **Payload**: `MediaPart` (Base64 Data URI) + `TextPart` (System Instructions + User Prompt).
*   **Response Format**: Structured JSON (standardized via Zod schemas in Genkit).

## 6. Data Flow
1.  **Upload**: Client (`RedactionWorkflow.tsx`) captures file.
2.  **Transmission**: File is converted to a **Base64 Data URI**.
3.  **Ingestion**: Server Action (`redact.ts`) receives the Data URI.
4.  **Orchestration**: Action triggers Genkit flows in `src/ai/flows`.
5.  **Inference**: Genkit sends a multimodal request to the Gemini API.
6.  **Redaction**: LLM identifies PII and replaces it with `[REDACTED]`.
7.  **Visual Processing**: The frontend replaces the text `[REDACTED]` with a CSS-styled glass blur (`.redacted-pii`).
8.  **Output**: Redacted text and metadata (summary/report) are returned to the client.

## 7. Security & Privacy
*   **Storage**: Data is **not persistently stored**. Files are processed ephemerally in memory as Data URIs.
*   **Encryption**: All data is encrypted in transit via **TLS 1.3**.
*   **Temporary Memory**: Server-side memory is released immediately after the Server Action completes.
*   **Logging**: Basic metadata logging (LLM used, success/failure) is implemented for analytics, but **no document content** is ever logged.

## 8. Dataset Origin
*   **Type**: General-purpose multimodal corpus.
*   **PII Capability**: The models were trained on publicly available datasets that include varied document formats (invoices, resumes, IDs), allowing them to recognize PII patterns without a specific PII-only corpus.

## 9. Parameter Configuration
*   **Temperature**: `1.0` (Balanced for creative summarization and strict redaction).
*   **Max Tokens**: Configured via model defaults (typically 4,096 per response).
*   **Detection Categories**: Name, Address, Phone Number, Signature, ID, and user-defined Custom Rules.

## 10. Limitations
*   **False Negatives**: Highly ambiguous PII in extremely low-quality scans may be missed.
*   **Safety Filters**: The model may occasionally trigger safety filters on documents containing sensitive but non-violating topics (e.g., medical records).
*   **Context Window**: While Gemini 1.5 has a massive context window, extremely large documents (100+ pages) may require chunking for optimal redaction accuracy.
