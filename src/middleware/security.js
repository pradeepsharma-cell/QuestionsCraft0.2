const xss = require('xss');
const { OpenAI } = require('openai');
const { v4: uuidv4 } = require('uuid');

// Initialize OpenAI instance
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Middleware: Request ID and logging
 * Adds a unique request ID for tracing and logs incoming requests
 */
const requestLogger = (req, res, next) => {
  const requestId = uuidv4();
  req.requestId = requestId;

  console.log(`[${new Date().toISOString()}] [${requestId}] ${req.method} ${req.path} - IP: ${req.ip}`);

  // Add request ID to response headers
  res.set('X-Request-ID', requestId);
  next();
};

/**
 * Middleware: Input Validation and Sanitization
 * - Enforces length limit
 * - Strips dangerous HTML (XSS prevention)
 * - Logs validation failures
 */
const sanitizeInput = (req, res, next) => {
  let { question } = req.body;

  if (!question || typeof question !== 'string') {
    console.warn(`[${req.requestId}] Validation failed: Question missing or not a string`);
    return res.status(400).json({
      error: 'Question is required and must be text.',
      requestId: req.requestId
    });
  }

  // 1. Length Limit (e.g. max 500 characters) to prevent DoS
  if (question.length > 500) {
    console.warn(`[${req.requestId}] Validation failed: Question too long (${question.length} chars)`);
    return res.status(400).json({
      error: 'Question is too long (max 500 characters).',
      requestId: req.requestId
    });
  }

  // 2. Trim and check for empty string
  const trimmedQuestion = question.trim();
  if (trimmedQuestion.length === 0) {
    console.warn(`[${req.requestId}] Validation failed: Question is empty after trimming`);
    return res.status(400).json({
      error: 'Question cannot be empty or whitespace only.',
      requestId: req.requestId
    });
  }

  // 3. HTML Stripping / XSS Prevention
  // xss() will remove <script> tags, onload handlers, etc.
  const sanitizedQuestion = xss(trimmedQuestion);

  // Log sanitization (in production, you might want to log only in debug mode)
  if (question !== sanitizedQuestion) {
    console.log(`[${req.requestId}] Input sanitized: removed potentially dangerous content`);
  }

  req.body.sanitizedQuestion = sanitizedQuestion;
  req.body.originalQuestionLength = question.length;

  next();
};

/**
 * Middleware: OpenAI Moderation API
 * Checks if the text violates safety guidelines (hate speech, violence, etc.)
 * Returns detailed moderation results if flagged
 */
const moderateContent = async (req, res, next) => {
  try {
    const { sanitizedQuestion } = req.body;
    const requestId = req.requestId;

    console.log(`[${requestId}] Calling OpenAI Moderation API for content: ${sanitizedQuestion.substring(0, 50)}...`);

    // Call OpenAI Moderation API
    const moderationResponse = await openai.moderations.create({
      input: sanitizedQuestion,
      model: "text-moderation-latest"
    });

    const result = moderationResponse.results[0];
    const isFlagged = result.flagged;

    if (isFlagged) {
      // Extract categories that were flagged
      const flaggedCategories = Object.entries(result.categories)
        .filter(([category, flagged]) => flagged)
        .map(([category]) => category);

      console.warn(`[${requestId}] Content flagged by moderation API. Categories: ${flaggedCategories.join(', ')}`);

      return res.status(403).json({
        error: 'Your input violates safety policies.',
        flaggedCategories: flaggedCategories,
        requestId: requestId
      });
    }

    console.log(`[${requestId}] Content passed moderation check`);
    // Input is safe, continue
    next();
  } catch (error) {
    console.error(`[${req.requestId}] Moderation API Error:`, error);

    // Determine if it's a rate limit or authentication error
    let errorMessage = 'Internal server error during moderation.';
    let statusCode = 500;

    if (error.status === 429) {
      errorMessage = 'Moderation service rate limit exceeded. Please try again later.';
      statusCode = 429;
    } else if (error.status === 401) {
      errorMessage = 'Moderation service authentication failed.';
      statusCode = 500;
    }

    return res.status(statusCode).json({
      error: errorMessage,
      requestId: req.requestId
    });
  }
};

module.exports = {
  requestLogger,
  sanitizeInput,
  moderateContent
};
