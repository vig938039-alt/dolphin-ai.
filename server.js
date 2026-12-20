
const express = require("express");

const app = express();

app.use(express.json());

// Home page - check server
app.get("/", (req, res) => {
    res.send("Dolphin AI Server is alive!");
});

// AI question endpoint
app.post("/ask", async (req, res) => {
    try {
        const question = req.body.question;

        if (!question) {
            return res.status(400).json({
                answer: "Please ask me a question."
            });
        }

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                answer: "Gemini API key is missing from server."
            });
        }

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + apiKey,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    contents: [
                        {
                            role: "user",
                            parts: [
                                {
                                    text: "You are Dolphin, a friendly and intelligent voice assistant. Answer naturally, clearly, and helpfully. Keep answers suitable for speaking aloud. User question: " + question
                                }
                            ]
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Gemini API error:", data);

            return res.status(500).json({
                answer: data.error?.message || "Gemini AI server error."
            });
        }

        const answer =
            data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!answer) {
            return res.json({
                answer: "Sorry, I could not generate an answer."
            });
        }

        res.json({
            answer: answer
        });

    } catch (error) {
        console.error("Server error:", error);

        res.status(500).json({
            answer: "Unable to connect to Gemini AI. Please try again."
        });
    }
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Dolphin AI server running on port " + PORT);
});
