const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

// Initialize Gemini
// Make sure GEMINI_API_KEY is in your .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/', async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ reply: "Message is required." });
    }

    try {
        // Use a model optimized for chat/text
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        // Add context to make it behave like a health assistant
        const contextPrompt = `
            You are a helpful, empathetic assistant for a health application. 
            Answer health-related queries concisely. 
            If the query is a serious medical emergency, advise them to call emergency services immediately.
            User Query: ${message}
        `;

        const result = await model.generateContent(contextPrompt);
        const response = await result.response;
        const text = response.text();

        res.json({ reply: text });

    } catch (error) {
        console.error('Gemini API Error:', error);
        res.status(500).json({ reply: "I'm having trouble connecting to the AI service right now." });
    }
});

module.exports = router;