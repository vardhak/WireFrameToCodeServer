const express = require("express");
const { Writable } = require("stream");
const { stream } = require("undici");
const router = express.Router();

router.post("/ask-ai", async (req, res) => {
    const { prompt, imageUrl, modelName } = req.body;

    if (!prompt || !imageUrl || !modelName) {
        return res.status(400).json({ error: "Missing prompt, imageUrl, or modelName" });
    }

    try {
        res.setHeader("Content-Type", "text/plain");

        await stream(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: modelName,
                    stream: true,
                    messages: [
                        {
                            role: "user",
                            content: [
                                { type: "text", text: prompt },
                                { type: "image_url", image_url: { url: imageUrl } }
                            ]
                        }
                    ]
                }),
            },
            () => {
                return new Writable({
                    write(chunk, _encoding, callback) {
                        try {
                            // Decode streamed buffer to string
                            const dataStr = chunk.toString("utf8").trim();

                            // Some chunks might contain multiple "data: ..." lines
                            const lines = dataStr.split("\n").filter(line => line.startsWith("data: "));

                            for (const line of lines) {
                                const jsonStr = line.replace(/^data: /, "");

                                if (jsonStr === "[DONE]") {
                                    res.end();
                                    return callback();
                                }

                                const parsed = JSON.parse(jsonStr);
                                const content = parsed?.choices?.[0]?.delta?.content;

                                if (content) {
                                    res.write(content); // only stream the text content
                                }
                            }

                            callback();
                        } catch (err) {
                            console.error("Chunk parsing error:", err);
                            callback(err);
                        }
                    },
                    final(callback) {
                        res.end();
                        callback();
                    },
                    destroy(err, cb) {
                        console.error("Writable stream destroyed:", err);
                        cb(err);
                    }
                });
            }
        );
    } catch (error) {
        console.error("Streaming error:", error);
        if (!res.headersSent) {
            return res.status(500).json({ error: "Failed to stream OpenRouter response", details: error.message });
        }
        res.end();
    }
});

module.exports = router;



















// router.post("/ask-ai", async (req, res) => {
//     const {prompt, imageUrl, modelName} = req.body;
//
//     if (!prompt || !imageUrl || !modelName) {
//         return res.status(400).json({error: "modelName, prompt and imageUrl are required"});
//     }
//
//     try {
//         const response = await axios.post(
//             "https://openrouter.ai/api/v1/chat/completions",
//             {
//                 model: modelName,
//                 stream: true,
//                 messages: [
//                     {
//                         role: "user",
//                         content: [
//                             {type: "text", text: prompt},
//                             {type: "image_url", image_url: imageUrl}
//                         ]
//                     }
//                 ]
//             },
//             {
//                 headers: {
//                     Authorization: `Bearer ${OPENROUTER_API_KEY}`,
//                     "Content-Type": "application/json",
//                     "HTTP-Referer": "https://yourdomain.com",
//                     "X-Title": "My App"
//                 },
//                 responseType: 'stream',
//                 timeout: 15000 // Add timeout
//             }
//         );
//
//         res.setHeader("Content-Type", "text/event-stream");
//         res.setHeader("Cache-Control", "no-cache");
//         res.setHeader("Connection", "keep-alive");
//         res.flushHeaders?.();
//
//         let buffer = "";
//
//         response.data.on("data", (chunk) => {
//             buffer += chunk.toString();
//
//             const lines = buffer.split("\n");
//             buffer = lines.pop();
//
//             for (const line of lines) {
//                 if (line.startsWith("data:")) {
//                     const jsonStr = line.replace(/^data:\s*/, "");
//                     if (jsonStr === "[DONE]") continue;
//
//                     try {
//                         const parsed = JSON.parse(jsonStr);
//                         const content = parsed?.choices?.[0]?.delta?.content;
//                         if (content) {
//                             res.write(content);
//                         }
//                     } catch (err) {
//                         console.error("Parse error:", err.message);
//                     }
//                 }
//             }
//         });
//
//         response.data.on("end", () => res.end());
//         response.data.on("error", (err) => {
//             console.error("Streaming error:", err.message);
//             res.end();
//         });
//
//     } catch (err) {
//         console.error("Request Error:", err); // Log full object
//         res.status(500).json({
//             error: "AI Request Failed",
//             message: err.message,
//             status: err.response?.status,
//             data: err.response?.data?.error || null
//         });
//     }
// });
//
// module.exports = router;
