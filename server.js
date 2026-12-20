
const express = require("express");

const app = express();
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = "gemini-3.5-flash-lite";

app.get("/", (req, res) => {
    res.send("🐬 DOLPHIN AI Smart Memory Server is running!");
});

app.post("/ask", async (req, res) => {
    try {
        const question = req.body.question || "";
        const history = req.body.history || [];
        const memory = req.body.memory || [];

        if (!API_KEY) {
            return res.status(500).json({
                answer: "Gemini API key is missing on the server."
            });
        }

        if (!question.trim()) {
            return res.status(400).json({
                answer: "Please send a question."
            });
        }

        const memoryText = Array.isArray(memory)
            ? memory.join("\n")
            : String(memory);

        const historyText = Array.isArray(history)
            ? history.slice(-20).map(item => {
                const role = item.role === "model" ? "DOLPHIN" : "USER";
                return role + ": " + item.text;
            }).join("\n")
            : "";

        const prompt = `
You are DOLPHIN, a friendly, intelligent personal AI assistant.

PERSONAL MEMORY:
${memoryText || "No saved personal memories yet."}

CONVERSATION HISTORY:
${historyText || "No previous conversation."}

CURRENT USER MESSAGE:
${question}

Instructions:
- Use personal memory naturally when it is relevant.
- Remember facts provided in the memory section for this conversation.
- Never claim you saved a memory permanently yourself.
- Be helpful, smart, friendly and conversational.
- Answer clearly and avoid unnecessary long replies.
- If the user asks about remembered information, use the memory above.
`;

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [
                        {
                            role: "user",
                            parts: [{ text: prompt }]
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Gemini error:", data);

            return res.status(response.status).json({
                answer: data.error?.message || "Gemini request failed."
            });
        }

        const answer =
            data.candidates?.[0]?.content?.parts
                ?.map(part => part.text || "")
                .join("")
                .trim() || "I couldn't generate an answer.";

        res.json({ answer });

    } catch (error) {
        console.error("Server error:", error);

        res.status(500).json({
            answer: "DOLPHIN server error. Please try again."
        });
    }
});

app.listen(PORT, () => {
    console.log(`🐬 DOLPHIN server running on port ${PORT}`);
});
