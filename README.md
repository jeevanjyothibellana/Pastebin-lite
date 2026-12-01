# Pastebin Lite

A simple text-sharing application that allows users to create text pastes and share them using unique URLs.

## Features

- Create and share text pastes.
- Generate unique shareable links.
- Retrieve paste content using a unique ID.
- Set optional paste expiry time (TTL).
- Set optional maximum view limits.
- Automatically make expired or view-limit-exceeded pastes unavailable.
- Safely display paste content as plain text.
- Store paste data in a PostgreSQL database.

## Technology Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js, TypeScript
- **Database:** PostgreSQL (Neon)
- **Development tools:** VS Code, npm

## Prerequisites

- Node.js
- npm
- PostgreSQL database

## Installation and Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/jeevanjyothibellana/Pastebin-lite.git
   ```

2. Navigate to the project directory:

   ```bash
   cd Pastebin-lite
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file in the project root:

   ```env
   PORT=3000
   NODE_ENV=development
   TEST_MODE=0
   DATABASE_URL=YOUR_POSTGRESQL_CONNECTION_STRING
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the application:

   http://localhost:3000

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/healthz` | Check application and database health |
| POST | `/api/pastes` | Create a new paste |
| GET | `/api/pastes/:id` | Retrieve paste content |
| GET | `/p/:id` | Display paste in the browser |

## Database

Paste data is stored persistently in a PostgreSQL database hosted on Neon.

Each paste contains:
- Unique ID
- Text content
- Creation timestamp
- Optional expiry timestamp
- Optional maximum view count
- Current successful API view count

## Build

To compile the TypeScript source:

```bash
npm run build
```

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Server port |
| `NODE_ENV` | Application environment |
| `TEST_MODE` | Enables deterministic test-time handling when set to `1` |
| `DATABASE_URL` | PostgreSQL connection string |

## Security

- Database credentials are stored in environment variables.
- `.env` is excluded from Git.
- Paste content is HTML-escaped before browser display.
- Database queries use parameterized SQL statements.