# Assessment App

A small full-stack app to **create assessments, take them, and store the submitted answers**.

- **Backend:** ASP.NET Core 10 Web API + Entity Framework Core (SQLite)
- **Frontend:** React 19 + TypeScript + Vite + React Router

## Features

- Create an assessment with a title, description, and any number of questions.
- Question types: short text, single choice, and multiple choice.
- Take an assessment and submit answers (server-side validation ensures every question is answered).
- All submissions are persisted in SQLite and viewable per assessment.
- Delete an assessment (cascades to its questions and submissions).

## Project structure

```
assessment-app/
├── server/   # ASP.NET Core 10 Web API (AssessmentApp.Api)
└── client/   # React + Vite frontend
```

## Prerequisites

- [.NET SDK 10](https://dotnet.microsoft.com/download)
- [Node.js 20.19+ or 22.12+](https://nodejs.org/)

## Running locally

### 1. Backend (API)

```bash
cd server
dotnet run
```

The API starts on `http://localhost:5185`. The SQLite database (`assessment.db`)
and schema are created automatically on first run via EF Core migrations.

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

The app runs on `http://localhost:5173` and proxies `/api` requests to the
backend. Override the backend target with the `VITE_API_PROXY` env var if needed.

## API overview

| Method | Route                                   | Description                          |
| ------ | --------------------------------------- | ------------------------------------ |
| GET    | `/api/assessments`                      | List assessments (with counts)       |
| GET    | `/api/assessments/{id}`                 | Get an assessment with its questions |
| POST   | `/api/assessments`                      | Create an assessment                 |
| DELETE | `/api/assessments/{id}`                 | Delete an assessment                 |
| POST   | `/api/assessments/{id}/submissions`     | Submit answers                       |
| GET    | `/api/assessments/{id}/submissions`     | List stored submissions              |

## Database migrations

```bash
cd server
dotnet ef migrations add <Name>
dotnet ef database update
```
