
# ReDoc Master Generation Prompt

Use the following prompt in a new Firebase Studio project to recreate this application from scratch with all its features and styling.

---

**Prompt:**

Create a high-security, privacy-first document redaction web application called **ReDoc**.

### 🛠 Tech Stack
- **Frontend**: Next.js 15 (App Router), React 18, Tailwind CSS, ShadCN UI components.
- **AI/GenAI**: Genkit framework with Google Gemini 1.5 Flash-002.
- **Backend**: Firebase Authentication (Google & Email) and Cloud Firestore for history.
- **Icons**: Lucide React.
- **Animations**: ShuffleText (for titles), Prism backgrounds, and Electric borders for interactive elements.

### 🎨 Visual Identity & UI
- **Primary Color**: Slate Blue (#708090) for a secure, professional feel.
- **Background**: Very desaturated Light Gray (#F0F0F0).
- **Accent**: Dusty Rose (#D8BFD8) for key interactive elements.
- **Typography**: 'Inter' sans-serif throughout.
- **Redaction Style**: PII should be visually hidden using a **baby-pink glass-blur** effect (`backdrop-filter: blur(8px)`, light pink background with transparency).

### 🚀 Core Features
1. **Document Upload**: Support PDF, Image (OCR), and Text files via a specialized drag-and-drop zone with an "Electric Border" animation.
2. **Unified AI Redaction Pipeline**:
    - Implement a single **Genkit Unified Flow** using **Gemini 1.5 Flash-002**.
    - The AI must extract all text and identify PII (Names, Addresses, Phone Numbers, Emails, Signatures, IDs).
    - It must replace identified PII with the literal string `[REDACTED]`.
    - It should optionally generate a one-line content summary and a categorical PII count report (e.g., "Names: 3, IDs: 1").
3. **Premium Dashboard**:
    - Users can sign in via Google or Email.
    - Authenticated users see a history of their redacted documents stored in Firestore.
    - Authenticated users unlock "AI Summary", "Anonymization Reports", and "Custom Redaction Rules" (text input for specific keywords to hide).
4. **Visual Masking Logic**:
    - The frontend must parse the redacted text and replace the string `[REDACTED]` with the styled glass-blur span.
5. **Security & Performance**:
    - Implement **stateless processing**: Document data is sent as Base64 for processing but never stored persistently in its raw form.
    - Use robust error handling for API quota limits and fallback models.

### 🏗 Architecture Notes
- Use **Next.js Server Actions** to bridge the frontend and Genkit flows.
- Organize AI logic in `src/ai/flows/` with Zod schema validation for inputs and outputs.
- Ensure the `[REDACTED]` string replacement logic is robust enough to handle various document layouts.
---
