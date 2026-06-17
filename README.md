# BFHL REST API

A production-ready REST API built with Express.js and TypeScript, designed to process mixed alphanumeric payloads.

## Features
- **Data Processing**: Extracts numbers, alphabets, special characters and calculates stats.
- **Asynchronous Processing**: Uses `worker_threads` to process payloads larger than 10,000 elements without blocking the main event loop.
- **Validation**: Strict validation using `express-validator`.
- **Error Handling**: Global error handler.
- **Logging**: Request and system logging via `winston`.
- **Testing**: Jest and Supertest setup with 80%+ coverage target.
- **Docker Support**: Dockerfile and docker-compose included.

## Setup Instructions

### Prerequisites
- Node.js (v18 or v20 recommended)
- npm

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

### Running the Application

**Development Mode:**
```bash
npm run dev
```

**Production Mode:**
```bash
npm run build
npm start
```

**Run Tests:**
```bash
npm run test
```

## API Examples

### POST /bfhl
Processes an array of data strings.

**cURL Command:**
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -H "X-Request-Id: REQ-12345" \
  -d '{"data": ["A", "1", "22", "$", "B", "7"]}'
```

### GET /bfhl/status/:correlationId
Checks the status of an asynchronous processing job (if payload size > 10,000).

**cURL Command:**
```bash
curl -X GET http://localhost:3000/bfhl/status/corr-uuid-here
```

## Architecture Notes
- **Controllers & Services**: Separation of concerns. Controllers handle HTTP layer, Services handle business logic.
- **Worker Threads**: For payloads > 10,000, `worker_threads` is invoked to process data synchronously in a separate V8 isolate.
- **O(n) Processing**: The parser algorithm ensures parsing and calculating statistics in a single iteration for optimal performance.

## Deployment Steps
- **Docker**: Run `docker-compose up -d` to deploy via Docker.
- **Render**: Connect the repo to Render and it will auto-detect `render.yaml`.
- **Railway**: Connect the repo and it will auto-detect `railway.json` or Dockerfile.
