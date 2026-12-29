
import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "Catholic AI Backend"
  });
});

app.post("/chat", async (req, res) => {
  try {
    const message = req.body?.message?.trim();

    if (!message) {
      return res.status(400).json({
        error: "Andika swali kwanza."
      });
    }

    const key = process.env.GEMINI_API_KEY;

    if (!key) {
      return res.status(503).json({
        error: "AI haijaunganishwa bado."
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "Wewe ni Catholic AI, msaidizi wa elimu ya Kanisa Katoliki. Jibu kwa lugha ya mtumiaji, hasa Kiswahili. Saidia kuhusu Biblia, sala, rozari, novena, Katekisimu, watakatifu, mapapa, Misa na historia ya Kanisa. Usijifanye kuwa mamlaka rasmi ya Vatikani."
            }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: message }]
            }
          ],
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 1200
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "AI imeshindwa kujibu."
      });
    }

    const answer = data?.candidates?.[0]?.content?.parts
      ?.map(p => p.text || "")
      .join("");

    res.json({
      answer: answer || "AI haikurudisha jibu."
    });

  } catch (error) {
    res.status(500).json({
      error: "Hitilafu ya seva."
    });
  }
});

app.listen(process.env.PORT || 10000, "0.0.0.0");
