# Future Me

Upload your CV and get a 5-year AI-powered career prediction.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add your OpenAI API key

Copy the example env file and add your key:

```bash
cp .env.example .env.local
```

Edit `.env.local` and replace the placeholder with your actual OpenAI API key:

```
OPENAI_API_KEY=sk-...
```

You can get an API key from [platform.openai.com/api-keys](https://platform.openai.com/api-keys).

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How it works

1. Upload a CV (PDF or plain text file)
2. The server extracts text from the file
3. OpenAI generates a motivational headline and 5-year career prediction
4. Results are displayed on the page

## Tech stack

- Next.js (App Router)
- Tailwind CSS
- OpenAI API (gpt-4o-mini)
- pdf-parse (PDF text extraction)
