# TalkPdf

TalkPdf is a full-stack PDF question-answering application. Users can create an account, upload PDFs, index their text with Gemini embeddings, and ask questions grounded in the uploaded document. Answers include page-level citations that open the relevant PDF page.

The repository contains two separate Node.js applications:

- `Client/` — React 19 + Vite frontend
- `Server/` — Express 5 API and RAG backend

## Current Features

- Email/password signup and login
- JWT authentication stored in browser `localStorage`
- Authenticated per-user document library
- Drag-and-drop or file-picker PDF upload
- PDF validation and configurable upload size limit
- PDF storage in MongoDB GridFS
- PDF text extraction with page metadata
- Text chunking with overlapping chunks
- Gemini embedding generation
- Embedding and chunk storage in MongoDB
- Cosine-similarity retrieval over a document's indexed chunks
- Gemini chat answer generation with the top five retrieved chunks
- Page-level citations with source excerpts
- PDF preview modal with direct page opening
- Chat history persisted in MongoDB
- Document deletion that removes chunks, chat messages, and GridFS PDF
- Responsive landing, login, signup, and workspace pages
- Light/dark theme with system preference support
- Accessible form validation announcements
- Markdown-style chat rendering, including code blocks and copy buttons

## Tech Stack

### Frontend

- React 19
- React DOM
- Vite 8
- Tailwind CSS 4 with `@tailwindcss/vite`
- Native browser routing through `History API`
- Native `fetch` API
- Native dialog/iframe PDF preview
- ESLint 10

The frontend has no React Router or separate state-management library. Routing, authentication, document state, and API access are implemented with React context and hooks.

### Backend

- Node.js with CommonJS modules
- Express 5
- MongoDB + Mongoose 9
- MongoDB GridFS for original PDF files
- JSON Web Tokens
- bcryptjs password hashing
- Zod request validation
- Multer in-memory PDF uploads
- `pdf-parse` text extraction
- LangChain Google Generative AI integrations
- Gemini embeddings and Gemini chat model
- CORS and dotenv

### Currently Unused Dependencies

The server package also lists `@google/genai`, `@langchain/core`, `@langchain/qdrant`, and `@qdrant/js-client-rest`. The current RAG implementation does not use Qdrant or `@google/genai`; embeddings and chunks are stored in MongoDB and similarity is calculated in application code.

## Repository Structure

```text
TalkPdf/
├── Client/
│   ├── src/
│   │   ├── assets/             # Static source assets
│   │   ├── components/         # Navbar, footer, icons, chat, PDF modal
│   │   ├── context/            # Auth, document, and router contexts
│   │   ├── hooks/              # Accessible form validation hook
│   │   ├── pages/              # Landing, login, signup, upload workspace
│   │   ├── utils/api.js        # API URL, token, and fetch helper
│   │   ├── App.jsx             # Provider composition and page selection
│   │   ├── main.jsx            # React entry point
│   │   └── index.css           # Tailwind/theme/form styles
│   ├── public/                 # Favicons/icons
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── Server/
│   ├── src/
│   │   ├── config/db.js        # MongoDB connection
│   │   ├── controllers/        # Auth, document, and chat controllers
│   │   ├── middleware/         # JWT protection and Multer upload
│   │   ├── models/             # User, Document, Message, Chunk
│   │   ├── routes/             # Auth, document, and chat routes
│   │   ├── services/ragService.js
│   │   └── utils/generateToken.js
│   ├── index.js                # Express entry point
│   └── package.json
└── README.md
```

## Architecture

```text
Browser
  ├─ React UI
  ├─ JWT in localStorage
  └─ fetch API
       │
       ▼
Express API
  ├─ /api/auth
  ├─ /api/documents
  └─ /api/chat
       │
       ├─ MongoDB
       │   ├─ Users
       │   ├─ Documents
       │   ├─ Messages
       │   └─ Chunks + embedding arrays
       │
       ├─ MongoDB GridFS
       │   └─ Original PDF files
       │
       └─ Gemini
           ├─ gemini-embedding-001 (default)
           └─ gemini-2.5-flash (default)
```

## RAG Flow

1. An authenticated user uploads a PDF.
2. Multer receives the file in memory.
3. The server validates PDF MIME type/name and file size.
4. The original PDF is written to MongoDB GridFS.
5. A `Document` record is created.
6. `pdf-parse` extracts text page by page.
7. Text is normalized and split into chunks of approximately 1,000 characters with 200-character overlap.
8. Gemini creates an embedding for every chunk.
9. Chunk content, page number, filename, user ID, document ID, and embedding are stored in MongoDB.
10. A question is embedded with the same Gemini embedding model.
11. The server calculates cosine similarity between the question vector and every chunk for that user/document.
12. The top five chunks are passed to Gemini as context.
13. Gemini generates an answer constrained to the supplied PDF context.
14. The server returns the answer and up to three distinct page citations with scores/excerpts.
15. Chat messages are saved in MongoDB.

The current retrieval implementation is application-side cosine similarity over MongoDB chunk records. It is not MongoDB Atlas Vector Search and does not use a vector database.

## Data Models

### User

- Name
- Unique normalized email
- bcrypt-hashed password
- Timestamps

### Document

- Owner user ID
- Filename
- File size
- Page count
- Chunk count
- Summary/excerpt
- GridFS file ID
- Status (`ready` or `failed`)
- Timestamps

### Chunk

- Owner user ID
- Document ID
- Filename
- Page number
- Text content
- Numeric embedding array
- Timestamps

### Message

- Owner user ID
- Document ID
- Role (`user` or `assistant`)
- Text
- Citations (`page`, `score`, `excerpt`)
- Timestamps

## Authentication

- Signup and login return a JWT.
- The frontend stores the token under `talkpdf_token` in `localStorage`.
- Protected API routes require `Authorization: Bearer <token>`.
- JWT verification loads the current user from MongoDB.
- Passwords are hashed by a Mongoose pre-save hook.
- Login and signup request bodies are validated with Zod.
- Browser-side forms also use native HTML validation and custom accessible error announcements.

The current frontend “Keep me signed in” checkbox does not change token persistence; the token is always stored in `localStorage`.

## Environment Variables

Create `Server/.env` for the API.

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

Create `Client/.env` if the frontend API URL differs from the default:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

### Variable Notes

- `MONGO_URI` — required MongoDB connection URI.
- `JWT_SECRET` — required secret used to sign and verify JWTs.
- `GEMINI_API_KEY` — required for embeddings and chat.
- `PORT` — Express port; default `5000`.
- `CLIENT_URL` — CORS allowed frontend origin; default `http://localhost:5173`.
- `JWT_EXPIRES_IN` — JWT lifetime; default `7d`.
- `MAX_FILE_SIZE_MB` — upload limit; default `25`.
- `GEMINI_EMBEDDING_MODEL` — default `gemini-embedding-001`.
- `GEMINI_CHAT_MODEL` — default `gemini-2.5-flash`.
- `VITE_API_URL` — frontend API base URL; default `http://localhost:5000/api`.

Never commit real API keys, database credentials, or JWT secrets. `Server/.gitignore` ignores `.env`. If a real `.env` was ever committed or shared, rotate its credentials immediately.

## Local Setup

### Prerequisites

- Node.js 20 or newer recommended
- npm
- A MongoDB database
- A Google Gemini API key

### 1. Install frontend dependencies

```bash
cd Client
npm install
```

### 2. Install backend dependencies

```bash
cd ../Server
npm install
```

### 3. Configure environment variables

Create `Server/.env` using the variables above. Create `Client/.env` only if you need a custom API URL.

### 4. Start the API

```bash
cd Server
npm run dev
```

The API listens on `http://localhost:5000` by default.

### 5. Start the frontend

In another terminal:

```bash
cd Client
npm run dev
```

Vite serves the frontend on `http://localhost:5173` by default.

## Commands

### Frontend

```bash
cd Client
npm run dev       # Vite development server
npm run build     # Production build in dist/
npm run preview   # Preview the production build
npm run lint      # ESLint
```

### Backend

```bash
cd Server
npm run dev       # nodemon development server
npm start         # node index.js
```

The server has no test script or automated test suite.

## API Endpoints

All protected routes require `Authorization: Bearer <JWT>`.

### Health

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | No | API status message |

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Create account and receive JWT |
| POST | `/api/auth/login` | No | Login and receive JWT |
| GET | `/api/auth/me` | Yes | Get current user |

### Documents

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/documents` | Yes | List current user's documents |
| POST | `/api/documents/upload` | Yes | Upload PDF field named `file` |
| GET | `/api/documents/:id/file` | Yes | Stream original PDF from GridFS |
| DELETE | `/api/documents/:id` | Yes | Delete document, PDF, chunks, and messages |

### Chat

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/chat/:documentId` | Yes | Get persisted messages for a document |
| POST | `/api/chat` | Yes | Ask a question; body: `{ documentId, question }` |

## Frontend Behavior

- `/` — landing page
- `/login` — login
- `/signup` — signup
- `/upload` — authenticated PDF workspace
- Unknown paths currently fall back to the landing page.
- Navigation uses `window.history.pushState` and `popstate`.
- The upload page requires authentication before uploading.
- Multiple PDFs can be selected or dropped.
- Each file is uploaded sequentially.
- Temporary indexing entries are shown until upload/indexing completes.
- Selecting a document loads its persisted chat messages.
- Citation buttons open the PDF modal at the cited page.
- PDF preview fetches the authenticated file endpoint and creates a blob URL.

## Current Limitations and Caveats

- The landing page contains pricing and feature claims for Starter/Pro/Team plans, but there is no billing, plan enforcement, or team-account implementation.
- The UI says “5 PDF uploads” for Starter, but the server does not enforce a five-document limit.
- Pro features such as unlimited documents, multi-document RAG, priority queue, Markdown export, and full history sync are not implemented.
- Team features such as shared spaces, roles, audit logs, dedicated namespaces, and SSO are not implemented.
- The landing page describes “hybrid semantic retrieval,” but the current backend performs cosine similarity over MongoDB chunk embeddings only.
- The landing page says “sub-second indexing,” but indexing time depends on PDF size, Gemini API latency, and database performance.
- The chat API does not send previous messages to the Gemini prompt. It retrieves document chunks for the current question only, so conversational follow-ups do not have actual conversation memory.
- The frontend chat state is local to the current page/session and is reloaded from MongoDB when a document is selected.
- The server stores complete embedding arrays in MongoDB; there is no vector index or ANN search.
- PDF uploads are held in memory by Multer, then written to GridFS and parsed. Very large PDFs can consume significant memory.
- The upload UI hardcodes 25 MB, while the server limit is configurable through `MAX_FILE_SIZE_MB`. If the server limit differs, the frontend and server validation may disagree.
- `Document.status` supports `failed`, but the upload controller currently creates documents as `ready` before indexing and deletes the record on indexing failure. There is no persisted failed-document state.
- Upload cleanup deletes the GridFS file and document record on indexing failure, but chunk insertion failure may leave partial chunks because cleanup does not delete vectors in the catch path.
- `deletePdfFromGridFS` catches GridFS deletion errors and logs them, so document deletion can continue even if the original PDF remains in GridFS.
- The server error handler returns the error message for all non-Multer errors, including internal errors.
- Authentication uses bearer tokens in `localStorage`, which is susceptible to XSS; an HTTP-only cookie approach would be safer.
- CORS allows one configured origin only.
- There are no automated tests.
- There is no Docker/Compose configuration.
- The server package has no build step; it runs JavaScript directly.
- Qdrant and `@google/genai` dependencies are present but unused.

## Security and Production Notes

- Use a strong random `JWT_SECRET`.
- Rotate any credential that was exposed in logs, screenshots, chat, source control, or a shared `.env`.
- Use a managed MongoDB deployment and restricted database user.
- Restrict Gemini API key permissions and monitor usage.
- Consider rate limiting, upload quotas, request-size limits, and abuse protection.
- Consider HTTP-only secure cookies instead of `localStorage` JWTs.
- Consider server-side file scanning and stricter PDF validation.
- Consider background indexing jobs and a durable status model for large PDFs.
- Consider MongoDB Atlas Vector Search or a dedicated vector database for scalable retrieval.
- Add automated tests for auth, ownership checks, upload cleanup, RAG retrieval, and document deletion.
- Use HTTPS and production-specific CORS configuration.

## License

No repository-level license file is currently present. The server package declares ISC, but the repository itself does not include a license file. Add a license before redistributing the project.
