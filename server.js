import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// 🔥 MAIN AI ROUTE
app.post("/analyze", async (req, res) => {
  const text = req.body.text;

  if (!text) {
    return res.json({ reply: "Please enter project description." });
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3-8b-instruct",
        messages: [
          {
            role: "system",
            content: "You are a Software Project Management expert."
          },
          {
            role: "user",
            content: `
Analyze this project and recommend the best software process model from:
Agile, Waterfall, Spiral, V-Model

Project:
${text}

Give output in this format:

 Recommended Model:
 Why:
 Key Signals:
Scores:
 Tips:
 Risks:
`
          }
        ]
      })
    });

    const data = await response.json();

    console.log("🔥 FULL AI RESPONSE:", JSON.stringify(data, null, 2));

    const reply =
      data.choices?.[0]?.message?.content || "No response from AI";

    res.json({ reply });

  } catch (err) {
    console.error("❌ ERROR:", err);

    res.json({
      reply: "Error connecting to AI. Check terminal."
    });
  }
});

// 🚀 START SERVER
app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});