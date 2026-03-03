# Whitepaper: ReDoc - The AI-Powered Redaction Agent

**Author:** ReDoc Engineering Team  
**Date:** October 2023  
**Subject:** Privacy-First Automated Document Sanitization

---

## 1. Abstract
In an era of increasing data privacy regulations (GDPR, CCPA, HIPAA), the manual redaction of sensitive documents remains a significant bottleneck and a source of human error. **ReDoc** introduces an autonomous Redaction Agent that leverages Large Language Models (LLMs) to identify and mask Personally Identifiable Information (PII) with high precision. By utilizing a zero-trust, stateless architecture, ReDoc ensures that sensitive data is processed ephemerally without persistent storage, providing a secure bridge between raw documentation and public-facing information.

## 2. System Architecture Diagram
The ReDoc architecture is designed for modularity and security, separating the presentation layer from the heavy lifting performed by the GenAI orchestration layer.

```text
[ USER INTERFACE ]
       |
       | (File Upload / Base64 Payload)
       v
[ NEXT.JS SERVER ACTIONS ] <---- [ FIREBASE AUTH (Identity) ]
       |
       | (Orchestration & Parallel Execution)
       v
[ GENKIT FRAMEWORK ]
       |
       |--- [ REDACTION AGENT ] ----> (Gemini 1.5 Flash)
       |--- [ SUMMARY AGENT ]   ----> (Gemini 1.5 Flash)
       |--- [ REPORT AGENT ]    ----> (Gemini 1.5 Flash)
       |
       v
[ STRUCTURED JSON OUTPUT ]
       |
       | (Visual Masking / CSS Blur)
       v
[ USER BROWSER (Final Result) ]
```

## 3. Model Description
ReDoc utilizes **Google Gemini 1.5 Flash** as its core reasoning engine.
- **Multimodal Capabilities:** The model natively handles images and text without requiring a separate OCR (Optical Character Recognition) library, reducing latency and error propagation.
- **Inference Strategy:** We employ **Zero-Shot Inference** with specialized system instructions. The model is instructed to act as a "Privacy Compliance Officer."
- **Efficiency:** The "Flash" variant is chosen for its superior speed-to-accuracy ratio, making real-time document processing viable for web users.

## 4. Data Flow Pipeline
1.  **Ingestion:** User uploads a PDF, Image, or Text file.
2.  **Transformation:** The file is converted to a Base64-encoded Data URI on the client side.
3.  **Transmission:** The payload is sent via a secure Next.js Server Action to the Genkit environment.
4.  **Cognitive Processing:**
    - **Extraction:** The LLM extracts character data and spatial context.
    - **Identification:** Entities (Names, IDs, Phone Numbers) are detected based on semantic patterns.
    - **Substitution:** PII is replaced with a standard `[REDACTED]` token.
5.  **Aggregation:** Parallel agents generate a content summary and a categorical PII report.
6.  **Reconstruction:** The server sends the redacted text back to the client.
7.  **Visual Rendering:** The frontend replaces `[REDACTED]` tokens with baby-pink colored glass-blur spans.

## 5. API Integrations
-   **Genkit (Core Orchestrator):** Manages the lifecycle of AI flows and provides a structured schema for inputs and outputs via Zod.
-   **Google Generative AI SDK:** Interfaces directly with the Gemini API.
-   **Firebase SDK:** Provides user authentication and session management.

## 6. Security Measures
Security is not an afterthought in ReDoc; it is the foundation.
-   **Stateless Execution:** The server does not write uploaded files to disk or persistent storage. Data exists only in volatile memory during the duration of the API call.
-   **End-to-End Encryption:** All data in transit is protected by TLS 1.3.
-   **Redaction at the Source:** The LLM performs the redaction before the data ever returns to the user's browser, preventing sensitive data from being hidden only "visually" (which could be undone via Inspect Element).

## 7. Limitations
-   **Handwriting Complexity:** While Gemini is proficient, extremely messy handwriting in low-resolution scans may occasionally lead to missed entities.
-   **Probabilistic Nature:** As with all LLMs, the detection is probabilistic. ReDoc is intended as a high-efficiency tool to assist, not replace, final human review in legal-grade scenarios.
-   **File Size:** Large documents (>20 pages) may hit token limits or timeout thresholds of the server-side execution environment.

## 8. Future Improvements
-   **Model Fine-Tuning:** Developing a specialized LoRA (Low-Rank Adaptation) for specific legal or medical document formats.
-   **Advanced OCR:** Integrating specialized vision models for ultra-low-quality archival scans.
-   **Batch Processing:** Allowing users to upload zip files or entire folders for background redaction.
-   **Enterprise Connectors:** Direct integration with Google Drive, Dropbox, and S3.

---
*For more technical details, refer to the [Technical Architecture Document](./TECHNICAL_ARCHITECTURE.md).*
