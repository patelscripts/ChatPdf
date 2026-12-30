# TalkPdf

TalkPdf is a PDF question-answering app. Sign up, upload a PDF, and ask questions grounded in that document. Answers include page citations that open the relevant page.

- `Client/` — React + Vite frontend
- `Server/` — Express API and retrieval backend

## Features

- Email and password signup and login (JWT)
- Per-user PDF library with drag-and-drop upload
- PDF text extraction, chunking, and embeddings stored in MongoDB
- Answers from the top matching chunks, with page citations
- In-browser PDF preview
- Saved chat history
- Document deletion (file, chunks, and messages)
- Light and dark theme

## Stack

- **Frontend:** React 19, Vite, Tailwind CSS 4
- **Backend:** Node.js, Express 5, MongoDB (Mongoose + GridFS)
- **Auth:** JWT, bcrypt
- **AI:** LangChain (`@langchain/google-genai`)
  - Embeddings: `gemini-embedding-001` (`GoogleGenerativeAIEmbeddings`)
  - Chat: `gemini-2.5-flash` (`ChatGoogleGenerativeAI`)

## Setup

You need Node.js 20+, a MongoDB database, and a Gemini API key.

Create `Server/.env`:

```dotenv
MONGO_URI=mongodb://...
JWT_SECRET=replace-with-a-long-random-secret
GEMINI_API_KEY=replace-with-your-gemini-api-key

PORT=5000
CLIENT_URL=http://localhost:5173
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE_MB=25
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
GEMINI_CHAT_MODEL=gemini-2.5-flash
```

Optional `Client/.env` when the API is not on the default URL:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Do not commit real keys or database credentials.

```bash
cd Client && npm install
cd ../Server && npm install

# terminal 1
cd Server && npm run dev

# terminal 2
cd Client && npm run dev
```

- API: `http://localhost:5000`
- App: `http://localhost:5173`

## Commands

**Client:** `npm run dev` · `npm run build` · `npm run preview` · `npm run lint`

**Server:** `npm run dev` (nodemon) · `npm start`

## API

Protected routes need `Authorization: Bearer <JWT>`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | No | Health check |
| POST | `/api/auth/signup` | No | Create account |
| POST | `/api/auth/login` | No | Log in |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/documents` | Yes | List documents |
| POST | `/api/documents/upload` | Yes | Upload a PDF (`file`) |
| GET | `/api/documents/:id/file` | Yes | Stream the PDF |
| DELETE | `/api/documents/:id` | Yes | Delete document and related data |
| GET | `/api/chat/:documentId` | Yes | Chat history |
| POST | `/api/chat` | Yes | Ask a question (`documentId`, `question`) |

## Pages

- `/` landing
- `/login` and `/signup`
- `/upload` authenticated workspace
