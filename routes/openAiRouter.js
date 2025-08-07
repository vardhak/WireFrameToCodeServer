// routes/aiRouter.js
const express = require("express");
const router = express.Router();
const axios = require("axios");

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

router.post("/ask-ai", async (req, res) => {
    const { prompt, imageUrl, modelName } = req.body;

    if (!prompt || !imageUrl || !modelName) {
        return res.status(400).json({ error: "ModelName, Prompt and imageUrl are required" });
    }

    try {
        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: modelName,
                stream: true,
                messages: [
                    {
                        role: "user",
                        content: [
                            { type: "text", text: prompt },
                            { type: "image_url", image_url: imageUrl }
                        ]
                    }
                ]
            },
            {
                headers: {
                    Authorization: `Bearer ${OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://yourdomain.com",
                    "X-Title": "My App"
                },
                responseType: 'stream' // Important for streaming
            }
        );

        // Set headers to stream plain text
        res.setHeader('Content-Type', 'text/event-stream');

        // Pipe OpenRouter stream to client
        let buffer = "";

        response.data.on('data', (chunk) => {
            const lines = chunk.toString().split("\n").filter(line => line.trim() !== "");

            for (const line of lines) {
                if (line.startsWith("data:")) {
                    const jsonStr = line.replace(/^data:\s*/, "");
                    if (jsonStr === "[DONE]") continue;

                    try {
                        const parsed = JSON.parse(jsonStr);
                        const content = parsed?.choices?.[0]?.delta?.content;
                        if (content) {
                            res.write(content); // Send only the content text to frontend
                        }
                    } catch (err) {
                        console.error("Parse error:", err.message);
                    }
                }
            }
        });



        response.data.on('end', () => {
            res.end();
        });

        response.data.on('error', (err) => {
            console.error("Streaming error:", err.message);
            res.end();
        });

    } catch (err) {
        console.error(err.response?.data || err.message);
        res.status(500).json({
            error: "AI Request Failed",
            details: err.response?.data || err.message
        });
    }
});

module.exports = router;
