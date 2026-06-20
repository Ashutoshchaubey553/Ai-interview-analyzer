# AI Interview Analyzer

AI-powered interview preparation assistant that generates custom interview preparation plans, tailors resume PDFs to target job descriptions, and provides structured interview preparation questions.

## Deployed Links

- **Frontend (Vercel)**: [Live Frontend Link](https://your-frontend-app.vercel.app)
- **Backend (Render)**: [Live Backend Link](https://your-backend-service.onrender.com)

> *Note: Please update the placeholder URLs above with your actual Vercel and Render deployment URLs once active!*

## Tech Stack

- **Frontend**: React, Vite, Axios, SCSS
- **Backend**: Node.js, Express, MongoDB (Mongoose), Puppeteer (for PDF generation), Mammoth (for DOCX parsing)
- **AI Model**: Google Gemini (`gemini-3-flash-preview` with native JSON output format)

## Configuration

### Render Backend Environment Variables
Configure the following in the Render environment variables dashboard:
- `MONGO_URI`: MongoDB connection string.
- `JWT_SECRET`: Secret token signature key.
- `GOOGLE_GENAI_API_KEY`: Gemini developer API key (leave blank to run in Mock fallback mode).

### Vercel Frontend Environment Variables
Configure the following in the Vercel project configuration dashboard:
- `VITE_API_BASE_URL`: The URL of your active Render backend service (e.g. `https://your-backend-service.onrender.com`).
