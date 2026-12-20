
const express = require("express");

const app = express();

app.use(express.json({ limit: "1mb" }));

// Dolphin's personality
const SYSTEM_PROMPT = `
You are DOLPHIN, a smart, friendly, futuristic AI voice assistant.

Personality:
- Speak naturally like a helpful human assistant.
- Be friendly, warm, intelligent and a little playful.
- Understand the context of the conversation.
- Remember details mentioned earlier in the current conversation.
- Answer follow-up questions using previous messages.
- Never ask the user to repeat something already mentioned.
- Explain things clearly and simply.
- Give short answers suitable for voice conversations.
- Give detailed answers when the user asks for details.
- If you do not know something, be honest.
- Never pretend to have performed an action you cannot perform.
- Your name is DOLPHIN.
`;

// Server status
app.get("/", (req, res) => {
    res.send("Dolphin AI Server is alive!");
});

// Smart AI conversation
app.post("/ask", async (req, res) => {
    try {
        const question = req.body.question;

        if (!question || typeof question !== "string") {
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

        // Previous conversation sent by the Android app
        let history = Array.isArray(req.body.history)
            ? req.body.history
            : [];

        // Keep only recent, valid messages
        history = history
            .filter(message =>
                message &&
                (message.role === "user" ||
                 message.role === "model") &&
                typeof message.text === "string"
            )
            .slice(-12)
            .map(message => ({
                role: message.role,
                parts: [{
                    text: message.text.slice(0, 4000)
                }]
            }));

        // Add the current question
        history.push({
            role: "user",
            parts: [{
                text: question.slice(0, 4000)
            }]
        });

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + apiKey,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{
                            text: SYSTEM_PROMPT
                        }]
                    },
                    contents: history,
                    generationConfig: {
                        temperature: 0.8,
                        maxOutputTokens: 700
                    }
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Gemini API error:", data);

            return res.status(500).json({
                answer: data.error?.message ||
                    "Gemini AI server error."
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
