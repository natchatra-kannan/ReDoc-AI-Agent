# ReDoc - Privacy-First Document Redaction

ReDoc is a high-security document processing tool that uses advanced AI to identify and redact Personally Identifiable Information (PII) from sensitive files.

## 🚀 Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Library**: React 18
- **Styling**: Tailwind CSS
- **Components**: ShadCN UI / Radix UI
- **Icons**: Lucide React

### AI (GenAI)
- **Framework**: Genkit
- **Model**: Google Gemini 2.5 Flash
- **Features**: 
  - Automated PII Redaction
  - AI-Powered Content Summarization (Premium)
  - Detailed Anonymization Reports (Premium)
  - Custom Redaction Rules (Premium)

### Backend & Infrastructure
- **Platform**: Firebase
- **Authentication**: Simulated Auth Provider for testing.

## 🛠️ GitHub Push Guide: Step-by-Step

Follow these exact steps to host your code on GitHub.

### 1. Create the Repo on GitHub.com
1. Go to [GitHub.com](https://github.com/) and login.
2. Click the **"+"** icon in the top right -> **New repository**.
3. Name it `redoc-privacy`.
4. **DO NOT** check any boxes (No README, No .gitignore, No License).
5. Click **Create repository**.
6. Copy the **HTTPS URL** provided (e.g., `https://github.com/user/redoc-privacy.git`).

### 2. Push from the Terminal
Open the **Terminal** in this editor (Bottom tab) and run these commands one by one:

```bash
# Initialize git
git init

# Add all files (the .gitignore will keep secrets safe)
git add .

# Create initial commit
git commit -m "Initial commit: ReDoc with Gemini 2.5 Flash"

# Set branch to main
git branch -M main

# Link to your GitHub (Replace URL with the one you copied)
git remote add origin <YOUR_COPIED_URL>

# Push the code
git push -u origin main
```

### 3. What the Terminal might "say"
- **"Username for 'https://github.com':"** Type your GitHub username and press Enter.
- **"Password for 'https://github.com':"** **DO NOT use your login password.** GitHub requires a **Personal Access Token (PAT)**. 
  - To get one: GitHub Settings -> Developer Settings -> Personal Access Tokens -> Tokens (classic) -> Generate new token.
  - Give it `repo` permissions, copy the code, and paste it into the terminal when asked for a password.

## ⚙️ Local Development
1. Clone the repository.
2. Run `npm install`.
3. Create a `.env` file with `GOOGLE_GENAI_API_KEY`.
4. Start the development server with `npm run dev`.
