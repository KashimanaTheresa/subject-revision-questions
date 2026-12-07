
module.exports = async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  // Read the API key from Vercel's environment variables
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Gemini API key is not configured."
    });
  }

  try {
    const { mode, message, history, progress } = req.body || {};

    if (!["recommendation", "tutor"].includes(mode)) {
      return res.status(400).json({
        error: "Invalid coach mode."
      });
    }

    if (
      typeof message !== "string" ||
      message.trim().length === 0
    ) {
      return res.status(400).json({
        error: "Please enter a message."
      });
    }

    // Keep conversation history within a reasonable limit
    const safeHistory = Array.isArray(history)
      ? history.slice(-12).filter(function (item) {
          return (
            item &&
            ["user", "model"].includes(item.role) &&
            typeof item.text === "string"
          );
        })
      : [];

    const systemInstruction =
      "You are the Revision Quest learning coach. " +
      "Help learners understand HTML, CSS, JavaScript, Git, " +
      "and web development. Explain concepts clearly, " +
      "step by step, using examples when helpful. " +
      "Be encouraging but concise. " +
      "Do not invent learner progress or quiz results. " +
      "Use only the progress data provided. " +
      "For recommendations, suggest a useful next topic " +
      "based on completed lessons and quiz mistakes. " +
      "Make the recommendation understandable and editable. " +
      "The learner must accept it before it becomes their plan.";

    const contents = [
      ...safeHistory.map(function (item) {
        return {
          role: item.role,
          parts: [{ text: item.text }]
        };
      }),
      {
        role: "user",
        parts: [
          {
            text:
              "Mode: " + mode + "\n" +
              "Learner progress: " +
              JSON.stringify(progress || {}) +
              "\n\nLearner message: " +
              message
          }
        ]
      }
    ];

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
          contents: contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data.error);

      return res.status(502).json({
        error: "Gemini could not generate a response."
      });
    }

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map(function (part) {
          return part.text || "";
        })
        .join("")
        .trim();

    if (!reply) {
      return res.status(502).json({
        error: "Gemini returned an empty response."
      });
    }

    return res.status(200).json({
      reply: reply
    });

  } catch (error) {
    console.error("Revision Coach error:", error);

    return res.status(500).json({
      error: "Something went wrong with the Revision Coach."
    });
  }
};