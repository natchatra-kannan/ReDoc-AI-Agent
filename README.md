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

Follow these exact steps to host your code on your repository: `https://github.com/natchatra-kannan/DocuswiftAIFinal.git`

### 1. Push from the Terminal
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

# Link to your GitHub
git remote add origin https://github.com/natchatra-kannan/DocuswiftAIFinal.git

# Push the code
git push -u origin main
```

### 2. Handling Authentication (The "Password" Prompt)
When you run the last command (`git push`), the terminal will ask for your credentials:

- **Username**: Type `natchatra-kannan` and press Enter.
- **Password**: **DO NOT use your login password.** GitHub requires a **Personal Access Token (PAT)**.
  - **To get one**: Go to GitHub Settings -> Developer Settings -> Personal Access Tokens -> Tokens (classic) -> Generate new token.
  - **Permissions**: Check the `repo` box.
  - **Note**: When you paste the token into the terminal, **no characters will appear**. This is normal. Just paste it and hit Enter.

## ⚙️ Local Development
1. Clone the repository.
2. Run `npm install`.
3. Create a `.env` file with `GOOGLE_GENAI_API_KEY`.
4. Start the development server with `npm run dev`.
