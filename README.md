# ReDoc - Privacy-First Document Redaction

ReDoc is a high-security document processing tool that uses advanced AI to identify and redact Personally Identifiable Information (PII) from sensitive files.

## 🚀 Tech Stack

### Frontend
- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/)
- **Library**: [React 18](https://reactjs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Components**: [ShadCN UI](https://ui.shadcn.com/) / [Radix UI](https://www.radix-ui.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

### AI (GenAI)
- **Framework**: [Genkit](https://github.com/firebase/genkit)
- **Model**: Google Gemini 1.5 Flash
- **Features**: 
  - Automated PII Redaction
  - AI-Powered Content Summarization (Premium)
  - Detailed Anonymization Reports (Premium)
  - Custom Redaction Rules (Premium)

### Backend & Infrastructure
- **Platform**: [Firebase](https://firebase.google.com/)
- **Hosting**: Firebase App Hosting
- **Authentication**: Simulated (Fake) Auth Provider for testing.

## 🧠 Algorithms & Core Logic

### 1. Contextual PII Detection
Instead of static Regular Expressions (Regex), ReDoc utilizes **LLM-based Zero-Shot Inference**. This allows the system to identify sensitive data by "understanding" the semantic context of a sentence, significantly reducing false positives compared to traditional pattern matching.

### 2. Abstractive Summarization
The premium "AI Summary" feature uses an **Abstractive Summarization Algorithm**. The model processes the entire document context and generates a novel, high-level summary from scratch, rather than simply extracting sentences from the original text.

### 3. Fault-Tolerant Model Fallback
The redaction engine implements a **Sequential Fallback Algorithm**. If the primary model (Gemini) encounters a safety filter or a rate limit, the system automatically retries the operation with secondary models to ensure maximum uptime for the user.

### 4. Deterministic Character Shuffling
The `ShuffleText` component uses a **Linear Scrambling Algorithm** synchronized with the browser's refresh rate via `requestAnimationFrame`. It calculates a random "scramble window" for each character in a string, creating a smooth visual transition from random symbols to the final text.

### 5. Client-Side Hydration Deferral
To prevent **Hydration Mismatch Errors**, we implement a **Client-Only Rendering Pattern**. Dynamic data like `Date.now()` and browser-modified attributes are deferred until after the React tree has successfully mounted in the user's browser.

## 🤖 Model & Training Basis

ReDoc is powered by **Google Gemini 1.5 Flash**.

- **Training**: The model is pre-trained by Google on a massive corpus of multimodal data (text, images, video, and code). It utilizes advanced transformer architectures and was refined using **Supervised Fine-Tuning (SFT)** and **Reinforcement Learning from Human Feedback (RLHF)** to ensure high instruction-following accuracy and safety.
- **Application Logic**: Our system leverages **Prompt Engineering**. We provide specific instructions to the model at runtime, enabling it to act as a data privacy expert without the need for application-specific re-training.
- **Performance**: The "Flash" variant is chosen for its low latency and high throughput, making it ideal for real-time document processing and interactive UI experiences.

## ✨ Features
- **Public Redaction**: Anyone can upload a document and redact standard PII.
- **Secure Dashboard**: Users can track their redaction history.
- **Premium Tools**: Authenticated users unlock AI summaries, detailed reports, and custom rules.
- **Privacy First**: All processing is handled via secure Genkit flows.

## 🛠️ Getting Started
1. Clone the repository.
2. Run `npm install`.
3. Start the development server with `npm run dev`.
