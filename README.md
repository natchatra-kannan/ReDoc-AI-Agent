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

## 🛠️ GitHub: Step-by-Step Push Guide

Follow these exact steps to host your code on GitHub:

### 1. Create the Repo on GitHub.com
1. Go to [GitHub.com](https://github.com/) and login.
2. Click the **"+"** icon in the top right -> **New repository**.
3. Name it `redoc-privacy`.
4. **DO NOT** check any boxes (No README, No .gitignore, No License).
5. Click **Create repository**.
6. Copy the **HTTPS URL** provided (e.g., `https://github.com/user/redoc-privacy.git`).

### 2. Push from this Terminal
1. Open the **Terminal** in this editor (Bottom tab or `Ctrl + \``).
2. Run these commands:

```bash
# Initialize git
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: ReDoc with Gemini 2.5 Flash"

# Set branch to main
git branch -M main

# Link to your GitHub (Replace URL with yours)
git remote add origin <YOUR_COPIED_GITHUB_URL>

# Push the code
git push -u origin main
```

*Note: If prompted for a password, use your GitHub **Personal Access Token (PAT)**.*

## ⚙️ Local Development
1. Clone the repository.
2. Run `npm install`.
3. Start the development server with `npm run dev`.
