const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper function to clean AI response
const sanitizeAndParse = (text) => {
    try {
        // 1. Extract the array part only (finds text between first [ and last ])
        const match = text.match(/\[[\s\S]*\]/);
        if (!match) throw new Error("No JSON array found in response");
        let jsonString = match[0];

        // 2. Fix common AI errors: trailing commas before closing brackets or braces
        //    (e.g., replace ", ]" with "]" and ", }" with "}")
        jsonString = jsonString.replace(/,\s*\]/g, ']').replace(/,\s*\}/g, '}');

        return JSON.parse(jsonString);
    } catch (error) {
        throw new Error("JSON Parsing failed: " + error.message);
    }
};

router.get('/recommendations', async (req, res) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
            Generate a list of 10 distinct, dynamic, and actionable health recommendations.
            
            STRICT OUTPUT FORMAT:
            - Return ONLY a raw JSON array. 
            - Do not use Markdown (no \`\`\`).
            - Do not include comments (// or /*).
            - Ensure there are NO trailing commas.
            
            Schema for each object:
            {
                "id": number,
                "title": "string (max 5 words)",
                "description": "string (concise)",
                "icon": "string (one word FontAwesome class, e.g., 'running', 'heart', 'tint')",
                "category": "string (Nutrition, Fitness, Mental Health, or Lifestyle)"
            }
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log("Raw AI Response:", text); // Helpful for debugging

        // Use the safe parser
        const recommendations = sanitizeAndParse(text);

        res.json(recommendations);

    } catch (error) {
        console.error('Gemini Error:', error.message);
        
        // Return STATIC data so the frontend never crashes
        res.json([
            { id: 1, title: "Drink Water", description: "Stay hydrated throughout the day.", icon: "tint", category: "Nutrition" },
            { id: 2, title: "Quick Walk", description: "Take a 10-minute walk to boost energy.", icon: "walking", category: "Fitness" },
            { id: 3, title: "Deep Breaths", description: "Take 5 deep breaths to reset focus.", icon: "lungs", category: "Mental Health" },
            { id: 4, title: "Stretch", description: "Stretch your neck and shoulders.", icon: "child", category: "Fitness" },
            { id: 5, title: "Eat a Fruit", description: "Have an apple or banana for a snack.", icon: "apple-alt", category: "Nutrition" },
            { id: 6, title: "Screen Break", description: "Look away from screens every 20 minutes.", icon: "eye", category: "Lifestyle" }
        ]);
    }
});

module.exports = router;