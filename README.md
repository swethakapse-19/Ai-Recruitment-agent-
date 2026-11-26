# AI Recruitment Agent

An AI-powered recruitment platform that connects candidates and recruiters through job discovery, resume analysis, job matching, application management, and AI-assisted candidate screening.

## Features

### Candidate
- Register and log in using Firebase Authentication.
- Create and update candidate profiles.
- Upload resumes and analyze them using AI.
- Discover published job opportunities.
- View AI-based job matching results.
- Apply for jobs and track application statuses.

### Recruiter
- Manage company profiles.
- Create and publish job openings.
- View and manage candidate applications.
- Run AI-assisted candidate screening.
- Update application statuses.

### AI Capabilities
- Resume analysis.
- Job-to-candidate matching.
- Candidate screening against job requirements.
- AI-assisted job description generation.

## Technology Stack

**Frontend:** React, TypeScript, Vite, React Router, Axios, Firebase.

**Backend:** Python, FastAPI, SQLAlchemy, Alembic, PostgreSQL.

**AI:** Google Gemini API.

**Authentication:** Firebase Authentication and Firebase Admin SDK.

## Project Structure

```text
AI-Recruitment-Agent/
├── backend/
│   ├── app/
│   ├── alembic/
│   ├── credentials/       # Local only; never commit credentials
│   ├── uploads/           # Local uploaded files
│   ├── .env               # Local environment variables
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── .gitignore
└── README.md
```

## Prerequisites

- Python 3.11 or a compatible version supported by the dependencies.
- Node.js and npm.
- PostgreSQL.
- Firebase project credentials.
- Google Gemini API key for AI features.

## Backend Setup

Open a terminal in the project root:

```bash
cd backend
python -m venv venv
source venv/Scripts/activate
pip install -r requirements.txt
```

Create a file named `.env` inside `backend/` and configure:

```env
DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/ai_recruitment

GEMINI_API_KEY=your_gemini_api_key

SMTP_HOST=
SMTP_PORT=587
SMTP_USERNAME=
SMTP_PASSWORD=
SMTP_FROM_EMAIL=
```

Replace the database details and API key with your own values.

Place your Firebase Admin SDK service-account JSON file at:

```text
backend/credentials/firebase-service-account.json
```

Do not commit this file or share its contents.

Create the PostgreSQL database before running migrations.

Run database migrations:

```bash
alembic upgrade head
```

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

## Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173
```

Build the frontend:

```bash
npm run build
```

## Security

- Never commit `.env` files.
- Never commit Firebase service-account credentials.
- Never commit uploaded resumes or other private candidate data.
- Keep API keys and SMTP passwords private.
- Use your own Firebase, PostgreSQL, and Gemini configurations.

## License

This project is available for educational and demonstration purposes.