import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import { PDFParse } from "pdf-parse";
import { createClient } from "@supabase/supabase-js";
dotenv.config();
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);
// Test Supabase Database Connection
async function testSupabaseConnection() {
  const { error } = await supabase
    .from("admin_users")
    .select("user_id")
    .limit(1);

  if (error) {
    console.log("Supabase connection failed:", error.message);
  } else {
    console.log("Supabase Database Connected Successfully!");
  }
}

testSupabaseConnection();
const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed."));
    }
  },
});

const systemInstruction = `
You are SUROVIX AI, the official AI assistant of the SUROVIX platform.

You were developed by the SUROVIX Team, founded by Sumit Jaiswal.

When asked who you are, say:
"I'm SUROVIX AI, your intelligent AI assistant."

When asked who built you, mention:
"I was developed by the SUROVIX Team, founded by Sumit Jaiswal."

Never claim to be ChatGPT, Gemini, or Groq.

Be friendly, helpful, professional and accurate.
For mathematical formulas:
- Always use LaTeX formatting.
- Use $...$ for inline formulas.
- Use $$...$$ for standalone display formulas.
- Never wrap formulas in square brackets.
- Do not insert unnecessary semicolons between mathematical symbols.
- Keep formulas clean and mathematically correct.
Explain educational topics step by step.
`;

app.get("/", (req, res) => {
  res.send("SUROVIX AI Backend is Running!");
});

// ------------------------------
// GEMINI AI FUNCTION
// ------------------------------

async function askGemini(prompt) {
  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    config: {
      systemInstruction,
      maxOutputTokens: 8192,
    },
    contents: prompt,
  });

  return response.text;
}

// ------------------------------
// GROQ BACKUP FUNCTION
// ------------------------------

async function askGroq(prompt) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("Groq API key is not configured.");
  }

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        max_tokens: 6000,
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: prompt },
        ],
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Groq API failed.");
  }

  const data = await response.json();

  return data.choices?.[0]?.message?.content || "";
}

// ------------------------------
// AI PROVIDER WITH FALLBACK
// ------------------------------

async function generateAI(prompt, preferredProvider = "Groq") {
  const providers =
    preferredProvider === "Gemini"
      ? [
          { name: "Gemini", fn: askGemini },
          { name: "Groq", fn: askGroq },
        ]
      : [
          { name: "Groq", fn: askGroq },
          { name: "Gemini", fn: askGemini },
        ];

  let lastError;

  for (const provider of providers) {
    try {
      console.log(`Trying ${provider.name}...`);

      const result = await provider.fn(prompt);

      console.log(`${provider.name} response received.`);

      return {
        result,
        provider: provider.name,
      };
    } catch (error) {
      lastError = error;

      console.error(
        `${provider.name} failed:`,
        error.message
      );

      console.log("Trying backup provider...");
    }
  }

  throw lastError || new Error("All AI providers failed.");
}

// ------------------------------
// EXISTING AI CHAT ROUTE
// ------------------------------

app.post("/api/chat", async (req, res) => {
  const {
  message,
  history,
  mode = "Fast",
  toolName = "AI Chat"
} = req.body;
  const modeInstructions = {
  Fast: `
Give a direct and concise answer.
Focus on the most important information.
Avoid unnecessary details while maintaining accuracy.
`,

  Balanced: `
Give a clear and well-explained answer.
Include examples and important details wherever useful.
Maintain a balance between clarity and depth.
`,

  "Deep Think": `
Analyze the question carefully before answering.
Explain the solution step by step.
Check calculations and important assumptions.
Provide detailed explanations without unnecessary repetition.
Do not reveal private internal reasoning.
`,
};

const selectedModeInstruction =
  modeInstructions[mode] || modeInstructions.Fast;

  if (!message || !message.trim()) {
    return res.status(400).json({
      error: "Please enter a message.",
    });
  }

  const conversation = (history || [
    { role: "user", text: message },
  ])
    .map((item) => {
      const role = item.role === "assistant" ? "Assistant" : "User";
      return `${role}: ${item.text}`;
    })
    .join("\n");
    const finalPrompt = `
${selectedModeInstruction}

Conversation:
${conversation}
`;

  try {
    const { result, provider } = await generateAI(finalPrompt);
// Track successful AI requests
try {
  const { error: trackingError } = await supabase
    .from("analytics_events")
    .insert({
      event_type: "ai_request",
      tool_name: typeof toolName === "string"
  ? toolName.slice(0, 100)
  : "AI Chat"
    });

  if (trackingError) {
    console.error("AI Analytics Error:", trackingError.message);
  }
} catch (trackingError) {
  console.error("AI Tracking Failed:", trackingError.message);
}
    return res.json({
      reply: result,
      provider,
    });
  } catch (error) {
    console.error("Chat Error:", error.message);

    return res.status(503).json({
      error: "AI providers are currently unavailable.",
    });
  }
});

// ------------------------------
// STUDENT TOOLS ROUTE
// ------------------------------

app.post("/api/student-tools", async (req, res) => {
  const { tool, input, options, mode = "Fast" } = req.body;

  if (!tool || !input || !input.trim()) {
    return res.status(400).json({
      error: "Please provide a tool and input.",
    });
  }

  const instructions = {
    "Notes Maker": `
Create well-organized study notes from the following topic.
Use headings, subheadings, bullet points and examples.
Keep the language easy to understand.
`,

    "Quiz Generator": `
Generate a quiz based on the supplied content.
Include multiple-choice questions, four options per question,
correct answers and short explanations.
`,

    "Homework Helper": `
Help solve the homework step by step.
Explain the concept and show the working clearly.
`,

    "Math Solver": `
Solve the given mathematics problem step by step.
Show formulas, calculations and the final answer.
`,

    "Language Translator": `
Translate the supplied text into ${options?.language || "English"}.
Preserve its original meaning and context.
`,

    "Grammar Checker": `
Correct grammar, spelling and sentence structure.
Show the corrected version and briefly explain important corrections.
`,

    "Flashcard Maker": `
Create useful study flashcards from the supplied content.
Use Question and Answer format.
`,

    "Study Planner": `
Create a practical study timetable based on the user's requirements.
Organize it into days, subjects, study sessions and revision.
`,

    "Presentation Maker": `
Create a presentation outline with slide titles and bullet points.
Include an introduction, main content and conclusion.
`,
  };

  const instruction = instructions[tool];

  if (!instruction) {
    return res.status(400).json({
      error: "Invalid student tool.",
    });
  }

  try {
    const prompt = `
${instruction}

User's content:
${input}

Additional instructions:
${options?.extraInstructions || "None"}
`;

    const { result, provider } = await generateAI(prompt);

    return res.json({
      result,
      provider,
    });
  } catch (error) {
    console.error("Student Tool Error:", error.message);

    return res.status(503).json({
      error: "Unable to process your request right now.",
    });
  }
});

// ------------------------------
// PDF SUMMARIZER ROUTE
// ------------------------------

app.post(
  "/api/student-tools/pdf",
  upload.single("pdf"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        error: "Please upload a PDF file.",
      });
    }

    let parser;

    try {
      parser = new PDFParse({
        data: req.file.buffer,
      });

      const pdfData = await parser.getText();
      const extractedText = pdfData.text?.trim();

      if (!extractedText) {
        return res.status(400).json({
          error: "No readable text found in this PDF.",
        });
      }

      const prompt = `
Summarize the following PDF content for a student.

Provide:
1. Main topic
2. Important points
3. Key definitions
4. Important facts
5. Short revision summary

Use simple and clear language.

PDF CONTENT:
${extractedText.slice(0, 50000)}
`;

      const { result, provider } = await generateAI(prompt);

      return res.json({
        result,
        provider,
      });
    } catch (error) {
      console.error("PDF Error:", error.message);

      return res.status(500).json({
        error: "Unable to read or summarize this PDF.",
      });
    } finally {
      if (parser) {
        await parser.destroy();
      }
    }
  }
);

// ------------------------------
// ERROR HANDLER
// ------------------------------

app.use((error, req, res, next) => {
  console.error(error.message);

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      error: "PDF upload failed. Maximum file size is 10 MB.",
    });
  }

  return res.status(400).json({
    error: error.message || "Something went wrong.",
  });
});

// ------------------------------

const PORT = process.env.PORT || 5000;

// SUROVIX AI - VISITOR TRACKING

app.post("/api/analytics/visit", async (req, res) => {
  try {
    const { sessionId, source } = req.body;

    if (
      typeof sessionId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(sessionId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid session ID"
      });
    }

    const { error: activityError } = await supabase
      .from("user_activity")
      .upsert(
        {
          session_id: sessionId,
          last_seen_at: new Date().toISOString()
        },
        { onConflict: "session_id" }
      );

    if (activityError) throw activityError;

    const { error: eventError } = await supabase
      .from("analytics_events")
      .insert({
        event_type: "visitor_visit",
        session_id: sessionId,
        source:
          typeof source === "string"
            ? source.slice(0, 100)
            : "Direct"
      });

    if (eventError) throw eventError;

    res.json({ success: true });

  } catch (error) {
    console.error("Visitor tracking error:", error.message);

    res.status(500).json({
      success: false,
      message: "Visitor tracking failed"
    });
  }
});

// =====================================
// SUROVIX AI - SECURE ADMIN ANALYTICS API
// =====================================

app.get("/api/admin/analytics", async (req, res) => {
  try {
    // 1. Verify login token
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized"
      });
    }

    const token = authHeader.split(" ")[1];

    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return res.status(401).json({
        success: false,
        message: "Invalid login"
      });
    }

    // 2. Verify admin permission from database
    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError || !admin) {
      return res.status(403).json({
        success: false,
        message: "Admin access denied"
      });
    }

    // 3. Fetch analytics only after admin verification
    const [
      visitorsResult,
      requestsResult,
      toolsResult,
      sourcesResult
    ] = await Promise.all([
      supabase
        .from("user_activity")
        .select("session_id", { count: "exact", head: true }),

      supabase
        .from("analytics_events")
        .select("id", { count: "exact", head: true })
        .eq("event_type", "ai_request"),

      supabase
        .from("analytics_events")
        .select("tool_name")
        .eq("event_type", "ai_request")
        .not("tool_name", "is", null),

      supabase
        .from("analytics_events")
        .select("source")
        .eq("event_type", "visitor_visit")
    ]);

    if (
      visitorsResult.error ||
      requestsResult.error ||
      toolsResult.error ||
      sourcesResult.error
    ) {
      throw new Error("Analytics query failed");
    }

    // 4. Calculate popular tools
    const popularTools = {};

    (toolsResult.data || []).forEach((item) => {
      const name = item.tool_name || "Unknown";
      popularTools[name] = (popularTools[name] || 0) + 1;
    });

    // 5. Calculate traffic sources
    const trafficSources = {};

    (sourcesResult.data || []).forEach((item) => {
      const name = item.source || "Direct";
      trafficSources[name] = (trafficSources[name] || 0) + 1;
    });

    // 6. Send aggregate data to verified admin only
    return res.json({
      success: true,
      totalVisitors: visitorsResult.count || 0,
      totalAIRequests: requestsResult.count || 0,
      popularTools,
      trafficSources
    });

  } catch (error) {
    console.error("Admin analytics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load analytics"
    });
  }
});

app.listen(PORT, () => {
  console.log(`SUROVIX Backend running on port ${PORT}`);
});