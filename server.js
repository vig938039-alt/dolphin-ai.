
const express = require("express");
const OpenAI = require("openai");

const app = express();
app.use(express.json());

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (req, res) => {
    res.send("Dolphin AI Server is alive!");
});

app.post("/ask", async (req, res) => {
    try {
        const response = await client.responses.create({
            model: "gpt-4.1-mini",
            instructions: "You are Dolphin, a friendly voice assistant. Give clear and natural answers.",
            input: req.body.question
        });

        res.json({ answer: response.output_text });

    } catch (error) {
        console.error(error);
        res.status(500).json({ answer: "AI connection failed." });
    }
});

app.listen(process.env.PORT || 3000);
