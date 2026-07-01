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
- **Model**: Google Gemini 2.5 Flash (Latest)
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

## 🛠️ GitHub Checkpoint & Pushing

### 1. Open the Terminal
To run the commands below, you need to open the terminal in your editor:
*   **Location**: Look at the bottom of the screen for the **"Terminal"** tab.
*   **Shortcut**: Press **`Ctrl + \``** (Backtick).
*   **Menu**: Go to **Menu > View > Terminal**.

### 2. Create a Repository
1. Go to [GitHub](https://github.com/) and create a new repository (do not initialize with README).
2. Copy the HTTPS URL of your new repo.

### 3. Connect and Push
Run these commands in the terminal you just opened. 

**Note**: If the terminal says "remote origin already exists", run `git remote remove origin` before adding your new URL.

```bash
git init
# Run this ONLY if you get an "already exists" error:
# git remote remove origin 

git remote add origin <YOUR_GITHUB_REPO_URL>
git add .
git commit -m "Checkpoint: Full implementation with Gemini 2.5 Flash"
git branch -M main
git push -u origin main
```
*Note: Use your GitHub Personal Access Token (PAT) as the password when prompted.*

## ⚙️ Local Development
1. Clone the repository.
2. Run `npm install`.
3. Start the development server with `npm run dev`.
