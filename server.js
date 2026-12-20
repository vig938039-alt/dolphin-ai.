
const express = require("express");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Dolphin AI Server is alive!");
});

app.post("/ask", async (req, res) => {
    try {
        const question = req.body.question;

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + process.env.GEMINI_API_KEY,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: "You are Dolphin, a friendly voice assistant. Give clear, natural answers. " + question
                        }]
                    }]
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Gemini API error:", data);
            return res.status(500).json({
                answer: "Gemini AI error. Check server logs."
            });
        }

        const answer = data.candidates?.[0]?.content?.parts?.[0]?.text
            || "Sorry, I could not answer.";

        res.json({ answer });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            answer: "AI connection failed."
        });
    }
});

app.listen(process.env.PORT || 3000);
