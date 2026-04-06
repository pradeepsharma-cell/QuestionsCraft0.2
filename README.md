# QuestionsCraft Secure Backend Scaffold

This repository contains the scaffolded secure Node.js backend for QuestionsCraft, implementing best-in-class operational security and content moderation based on the vulnerability review.

## Enhanced Security & Features

### Core Security Features
1. **Input Sanitization**: Strip `<script>` tags and malicious HTML injections using the `xss` library to prevent XSS. Length validation defaults to max 500 characters to prevent DoS.
2. **Content Guardrails**: Pre-screening inputs through the **OpenAI Moderation API** to detect hate speech, harassment, and violence with detailed category reporting.
3. **Internal System Prompt**: Fortified prompt architecture preventing prompt injection attacks.
4. **Rate Limiting**: `express-rate-limit` restrict users to 10 questions per minute per IP to protect your budget and uptime.
5. **Secrets Management**: Configuration via `.env` file instead of hardcoded API keys.
6. **Robust HTTP Headers**: Implemented `helmet` to harden default web framework headers.

### New Enhancements
7. **Request Tracing**: Unique request ID (`X-Request-ID`) for every request for better debugging and log correlation.
8. **Structured Logging**: Comprehensive logging with timestamps, request IDs, and IP addresses for audit trails.
9. **Enhanced Error Handling**: Detailed error responses with categorization (rate limits, moderation failures, validation errors).
10. **Health Monitoring**: `/api/health` endpoint for service health checks and monitoring.
11. **CORS Configuration**: Configurable CORS settings with sensible defaults.
12. **Request Validation**: Additional validation for empty inputs and whitespace-only questions.

## API Endpoints

### `GET /api/health`
- **Description**: Health check endpoint for monitoring service status.
- **Response**:
  ```json
  {
    "status": "healthy",
    "timestamp": "2024-01-01T12:00:00.000Z",
    "service": "QuestionsCraft API",
    "version": "1.0.0"
  }
  ```

### `POST /api/ask`
- **Description**: Submit a question to get an AI-generated answer.
- **Security Middleware**: Rate limiting → Input sanitization → Content moderation → AI generation.
- **Request Body**:
  ```json
  {
    "question": "Your question here"
  }
  ```
- **Success Response**:
  ```json
  {
    "success": true,
    "answer": "AI-generated answer",
    "timestamp": "2024-01-01T12:00:00.000Z"
  }
  ```
- **Error Responses**:
  - `400`: Invalid input (missing, too long, empty)
  - `403`: Content flagged by moderation API
  - `429`: Rate limit exceeded
  - `500`: Internal server error

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- OpenAI API key

### Installation
1. Clone the repository
2. Run `npm install` to install dependencies
3. Copy `.env.example` to `.env` and fill in your `OPENAI_API_KEY`:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   PORT=3000
   CORS_ORIGIN=*  # Optional: restrict to specific origins
   ```

### Running the Server
- **Development**: `npm run dev` (uses nodemon for auto-restart)
- **Production**: `npm start`

### Testing
1. Start the server: `npm run dev`
2. Check health: `curl http://localhost:3000/api/health`
3. Test the ask endpoint:
   ```bash
   curl -X POST http://localhost:3000/api/ask \
     -H "Content-Type: application/json" \
     -d '{"question": "What is the capital of France?"}'
   ```

## Project Structure
```
├── server.js              # Main server configuration
├── package.json          # Dependencies and scripts
├── .env.example          # Environment variables template
├── src/
│   ├── routes/
│   │   └── api.js        # API route definitions
│   └── middleware/
│       └── security.js   # Security middleware (sanitization, moderation)
└── README.md             # This file
```

## Logging & Monitoring
- All requests are logged with unique request IDs
- Failed validations and moderation flags are logged with warnings
- Response headers include `X-Request-ID` for client-side tracing
- Console output shows structured logs with timestamps

## Security Considerations
- API keys are never logged
- User inputs are sanitized before any processing
- Moderation happens before AI generation to prevent harmful content processing
- Rate limiting protects against abuse and DoS attacks
- All errors are generic to avoid information leakage
