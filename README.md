# SmartBank — AI-Powered Digital Banking Platform

A full-stack digital banking application with an AI-powered customer-support chatbot built using Retrieval-Augmented Generation (RAG). SmartBank combines banking-style workflows with policy-grounded answers from its own banking documents.

<p align="center">
  <img src="docs/images/system-architecture.png" alt="SmartBank system architecture" width="900">
</p>

<p align="center">
  <b>Frontend:</b> React + Vite &nbsp; | &nbsp;
  <b>Backend:</b> Node.js + Express &nbsp; | &nbsp;
  <b>AI:</b> Python + FastAPI + Gemini &nbsp; | &nbsp;
  <b>Database:</b> Neon PostgreSQL
</p>

## Contents
- [Live Demo](#-live-demo)
- [Project Overview](#-project-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Frontend Architecture](#-frontend-architecture)
- [Backend Architecture](#-backend-architecture)
- [Database Architecture](#-database-architecture)
- [RAG Architecture](#-rag-architecture)
- [Deployment Architecture](#-deployment-architecture)
- [Project Structure](#-project-structure)
- [Local Setup](#-local-setup)
- [Environment Variables](#-environment-variables)
- [Future Enhancements](#-future-enhancements)

## 🌐 Live Demo

- **Frontend:** [SmartBank Web App](https://fintech-smart-bank.vercel.app/)
- **Backend:** [Backend Service](https://fintech-smartbank-1.onrender.com)
- **AI API Documentation:** [FastAPI Swagger UI](https://fintech-smartbank-1.onrender.com/docs)

> Verify that the FastAPI service is deployed at the URL above. If it has a separate Render URL, update this link to that service's `/docs` URL.

## 📌 Project Overview

SmartBank is a portfolio project demonstrating how a modern web application can combine banking-style features with AI-powered customer support.

The React frontend communicates with the Express backend for banking operations. The chatbot communicates with a Python FastAPI service. The AI service retrieves relevant passages from SmartBank policy documents and uses Google Gemini to generate an answer grounded in the retrieved context.

> **Note:** SmartBank is a demonstration project, not a real bank. Do not use real financial or personal information.

## ✨ Features

### Banking application
- User registration and login.
- Password hashing with bcrypt.
- JWT-based authentication.
- Dashboard with account balance.
- Transfers between demo accounts.
- Transaction history.
- Transaction status display.

### AI customer-support chatbot
- Answers questions using SmartBank policy PDFs.
- Extracts and chunks policy documents.
- Retrieves relevant passages using embedding similarity.
- Uses Google Gemini 2.5 Flash to generate responses.
- Returns source document and page references.
- Handles greetings, clarification requests, and unsupported questions.

## 🧰 Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Database | PostgreSQL |
| Database hosting | Neon |
| AI API | Python, FastAPI |
| LLM | Google Gemini 2.5 Flash |
| RAG | Text embeddings, cosine similarity search, retrieval-augmented generation |
| Document input | PDF policy documents |
| Frontend deployment | Vercel |
| Backend / AI deployment | Render |
| Version control | Git, GitHub |

## 🏛️ System Architecture

The application is organized into three main parts:

1. **Frontend:** Displays the banking interface and chatbot.
2. **Backend:** Handles authentication, banking operations, and database access.
3. **AI service:** Processes chatbot questions, retrieves policy information, and generates grounded responses.

![SmartBank system architecture](docs/images/system-architecture.png)

<details>
<summary>View editable Mermaid diagram</summary>

```mermaid
flowchart TB
  U[Customer / User] --> FE[React + Vite Frontend]
  FE -->|Banking API requests| BE[Node.js + Express Backend]
  BE --> DB[(Neon PostgreSQL)]
  FE -->|Chat request| AI[Python + FastAPI RAG Service]
  AI -->|Retrieved context + prompt| LLM[Google Gemini 2.5 Flash]
  DOC[SmartBank Policy PDFs] --> ING[PDF processing and embeddings]
  ING --> AI
```
</details>

## 🎨 Frontend Architecture

The frontend is built with React and Vite. It provides the user-facing screens and sends requests to the backend and AI service.

Main feature areas:
- Authentication screens.
- Banking dashboard.
- Account balance display.
- Money transfer interface.
- Transaction history and status.
- AI chatbot interface.

![SmartBank frontend architecture](docs/images/frontend-architecture.png)

<details>
<summary>View editable Mermaid diagram</summary>

```mermaid
flowchart LR
  U[User] --> FE[React + Vite Application]
  FE --> AUTH[Login / Signup]
  FE --> DASH[Banking Dashboard]
  FE --> TX[Transfers and Transaction History]
  FE --> CHAT[RAG Chatbot]
  DASH --> API[Backend API]
  CHAT --> AI[FastAPI AI Service]
```
</details>

## ⚙️ Backend Architecture

The backend uses Node.js and Express.js to expose API endpoints for the frontend. It is responsible for authentication and banking-related operations.

Main responsibilities:
- User authentication.
- Password hashing with bcrypt.
- JWT creation and verification.
- Account and balance operations.
- Transfers between demo accounts.
- Transaction records and status.

![SmartBank backend architecture](docs/images/backend-architecture.png)

<details>
<summary>View editable Mermaid diagram</summary>

```mermaid
flowchart LR
  FE[React Frontend] --> API[Express.js API Server]
  API --> AUTH[JWT Authentication / bcrypt Password Hashing]
  API --> BANK[Account and Transfer Operations]
  API --> TX[Transaction History and Status]
  BANK --> DB[(Neon PostgreSQL)]
  TX --> DB
```
</details>

## 🗄️ Database Architecture

SmartBank uses PostgreSQL hosted on Neon.

The following is a **conceptual data model** showing the main entities suggested by the described banking features. It is not a verified export of the live database schema. Update names, columns, keys, constraints, and relationships to match the actual SQL schema before treating it as exact.

![SmartBank conceptual database architecture](docs/images/database-architecture.png)

<details>
<summary>View editable Mermaid ER diagram</summary>

```mermaid
erDiagram
  USERS ||--o{ ACCOUNTS : owns
  ACCOUNTS ||--o{ TRANSACTIONS : sends
  ACCOUNTS ||--o{ TRANSACTIONS : receives
  USERS {
    int id PK
  }
  ACCOUNTS {
    int id PK
    int user_id FK
    decimal balance
  }
  TRANSACTIONS {
    int id PK
    int sender_account_id FK
    int receiver_account_id FK
    decimal amount
    string status
  }
```
</details>

## 🤖 RAG Architecture

SmartBank uses Retrieval-Augmented Generation (RAG) so the chatbot can answer questions using the supplied SmartBank policy documents.

### Knowledge documents

The current knowledge base contains three policy PDFs:
- `SmartBank_Digital_Security_and_Fraud_Policy.pdf`
- `SmartBank_Personal_Loan_Policy.pdf`
- `SmartBank_Savings_Account_Policy.pdf`

### Document processing

The PDF processing pipeline extracts text and splits it into overlapping chunks.

| Setting | Current project value |
|---|---:|
| Number of policy PDFs | 3 |
| Total chunks | 33 |
| Chunk size | 800 |
| Chunk overlap | 100 |
| Embedding dimensions | 3072 |
| Minimum cosine similarity | 0.55 |

Chunk distribution:
- Security: 12 chunks.
- Personal loan: 11 chunks.
- Savings: 10 chunks.

### Question-answering flow

1. The user submits a question in the chatbot.
2. The AI service classifies the question.
3. The question is converted into an embedding.
4. Vector similarity search compares it with the stored document embeddings.
5. Relevant chunks are selected using the configured similarity threshold.
6. Retrieved context is supplied to Google Gemini 2.5 Flash.
7. The generated answer and available source references are returned to the frontend.

![SmartBank RAG architecture](docs/images/rag-architecture.png)

<details>
<summary>View editable Mermaid diagram</summary>

```mermaid
flowchart TD
  PDF[Policy PDFs] --> EXTRACT[PDF Text Extraction]
  EXTRACT --> CHUNK[Chunking: 800 size / 100 overlap]
  CHUNK --> EMB[Embedding Generation: 3072 dimensions]
  EMB --> STORE[embeddings.json: 33 chunks]
  Q[User Question] --> CLASS[Question Classification]
  CLASS --> SEARCH[Cosine Similarity Search: threshold 0.55]
  STORE --> SEARCH
  SEARCH --> CONTEXT[Relevant Context]
  CONTEXT --> GEMINI[Google Gemini 2.5 Flash]
  GEMINI --> ANSWER[Answer + Source Document / Page]
```
</details>

## 🚀 Deployment Architecture

The shared deployment setup uses Vercel for the frontend, Render for backend/AI services, and Neon for PostgreSQL. Confirm the exact deployed URL for each service before publishing.

![SmartBank deployment architecture](docs/images/deployment-architecture.png)

<details>
<summary>View editable Mermaid diagram</summary>

```mermaid
flowchart TB
  USER[Browser / User] --> VERCEL[Vercel: React Frontend]
  VERCEL --> RENDERBE[Render: Express Backend]
  RENDERBE --> NEON[(Neon PostgreSQL)]
  VERCEL --> RENDERAI[Render: FastAPI AI Service]
  RENDERAI --> GEMINI[Google Gemini API]
```
</details>

## 📁 Project Structure

```text
Fintech-SmartBank/
├── frontend/
│   └── React + Vite application
├── backend/
│   └── Node.js + Express application
├── ai-service/
│   ├── main.py
│   ├── embedding_service.py
│   ├── pdf_processor.py
│   ├── generate_embeddings.py
│   ├── vector_search.py
│   ├── question_classifier.py
│   ├── update_embedding_metadata.py
│   ├── embeddings.json
│   ├── documents/
│   │   ├── SmartBank_Digital_Security_and_Fraud_Policy.pdf
│   │   ├── SmartBank_Personal_Loan_Policy.pdf
│   │   └── SmartBank_Savings_Account_Policy.pdf
│   └── requirements.txt
├── docs/
│   ├── images/
│   └── diagrams/
└── README.md
```

> This is a simplified overview. Your repository may contain additional source files and folders.

## 🛠️ Local Setup

### Prerequisites
- Git.
- Node.js and npm.
- Python 3.
- Access to a PostgreSQL database.
- Google Gemini API key.

### 1. Clone the repository

```bash
git clone https://github.com/Ramcharan-40/Fintech-SmartBank.git
cd Fintech-SmartBank
```

### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Create the frontend environment file and configure the actual variables used by the frontend. The chatbot AI service URL variable is:

```env
VITE_AI_API_URL=your_ai_service_base_url
```

### 3. Start the backend

Open a separate terminal:

```bash
cd backend
npm install
```

Create the backend `.env` file and add the database connection string, JWT secret, and any other variables referenced by the backend source code.

Run the start script defined in `backend/package.json` (use `npm run dev` only if that script exists).

### 4. Start the AI service

Open another terminal:

```bash
cd ai-service
python -m venv venv
```

Activate the virtual environment on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create the AI service `.env` file and configure the Gemini API key using the exact environment-variable name expected by `main.py`.

Start FastAPI:

```bash
uvicorn main:app --reload
```

Open the API documentation:

```text
http://127.0.0.1:8000/docs
```

> Run the frontend, backend, and AI service in separate terminals. Follow the actual scripts and environment-variable names in your repository if they differ from these examples.

## 🔐 Environment Variables

Never commit `.env` files, database credentials, JWT secrets, or API keys.

| Service | Configuration |
|---|---|
| Frontend | AI service base URL and other Vite variables |
| Backend | PostgreSQL connection string, JWT secret, and application settings |
| AI service | Gemini API key and service configuration |

Use the exact variable names from the source code. Never publish real secret values in this README.

## ☁️ Deployment

| Component | Hosting platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| AI service | Render |
| PostgreSQL database | Neon |

For production, configure environment variables in each hosting provider and ensure the frontend points to the deployed API URLs. Configure CORS to allow the deployed frontend origin.

## 🔮 Future Enhancements

- Telugu AI voice customer-support agent.
- Speech-to-text integration.
- Telugu text-to-speech using the planned VoiceStudio setup.
- More flexible LLM-based question classification.
- Additional security, monitoring, and testing.

These are planned enhancements, not features claimed as completed.

## 🎯 Learning Outcomes

This project demonstrates practical experience with:
- Full-stack application development.
- REST API integration.
- Authentication and password hashing.
- Relational database usage.
- PDF processing and text chunking.
- Text embeddings and similarity search.
- Retrieval-Augmented Generation.
- LLM integration.
- Cloud deployment and environment configuration.

## 👨‍💻 Author

**Ramcharan Aerukonda**  
B.Tech — Computer Science and Engineering

- GitHub: [Ramcharan-40](https://github.com/Ramcharan-40)

---

If you find this project useful or interesting, feel free to explore the repository.
