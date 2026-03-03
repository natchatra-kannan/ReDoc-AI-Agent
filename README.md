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

## 🧠 Documentation

For deep dives into the architecture, security, and vision of the project:
- **[Technical Architecture Document](./TECHNICAL_ARCHITECTURE.md)** - For expert review and implementation details.
- **[Technical Whitepaper](./WHITEPAPER.md)** - For high-level system overview and theoretical basis.

## ✨ Features
- **Public Redaction**: Anyone can upload a document and redact standard PII.
- **Secure Dashboard**: Users can track their redaction history.
- **Premium Tools**: Authenticated users unlock AI summaries, detailed reports, and custom rules.
- **Privacy First**: All processing is handled via secure Genkit flows.

## 🛠️ Getting Started
1. Clone the repository.
2. Run `npm install`.
3. Start the development server with `npm run dev`.
