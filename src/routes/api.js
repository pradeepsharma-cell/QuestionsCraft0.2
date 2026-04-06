const express = require('express');
const router = express.Router();
const { sanitizeInput, moderateContent } = require('../middleware/security');
const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// The system prompt fortification
const SYSTEM_PROMPT = `You are a professional educational assistant.
If a user provides an inappropriate, offensive, or harmful input, do not process it.
Instead, respond with: 'I cannot process this request due to safety guidelines.'
Provide helpful, concise answers to questions.`;

/**
 * GET /api/health
 * Health check endpoint for monitoring
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'QuestionsCraft API',
    version: '1.0.0'
  });
});

/**
 * POST /api/ask
 * Fully secured route:
 * 1. Rate Limiting is applied from server.js
 * 2. sanitizeInput strips XSS and limits length
 * 3. moderateContent calls OpenAI Moderation API
 */
router.post('/ask', sanitizeInput, moderateContent, async (req, res) => {
  try {
    // We use the sanitized version of the question
    const { sanitizedQuestion } = req.body;

    // Additional validation: ensure question is not empty after sanitization
    if (!sanitizedQuestion || sanitizedQuestion.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Question cannot be empty after sanitization.'
      });
    }

    const chatCompletion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: sanitizedQuestion }
      ],
      max_tokens: 150
    });

    const answer = chatCompletion.choices[0].message.content;

    // Log successful request (in production you'd use a proper logger)
    console.log(`[${new Date().toISOString()}] Question processed: ${sanitizedQuestion.substring(0, 50)}...`);

    res.json({
      success: true,
      answer: answer,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Generative AI Error:', error);

    // More specific error handling
    let errorMessage = 'Failed to generate answer.';
    let statusCode = 500;

    if (error.response) {
      statusCode = error.response.status;
      errorMessage = `OpenAI API error: ${error.response.data?.error?.message || 'Unknown error'}`;
    } else if (error.request) {
      errorMessage = 'No response received from OpenAI API.';
    }

    res.status(statusCode).json({
      success: false,
      error: errorMessage
    });
  }
});

module.exports = router;
