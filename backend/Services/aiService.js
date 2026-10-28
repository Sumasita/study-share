const fs = require("fs");
const pdf = require("pdf-parse");
const mammoth = require("mammoth");

const GROQ_URL = "https://api.groq.com/openai/v1";
let activeModel = process.env.GROQ_MODEL || null;

// File se text nikalna (PDF, DOCX, TXT). Baaki types ke liye khali text.
async function extractText(filePath, fileType) {
  try {
    let text = "";
    if (fileType === ".pdf") {
      const data = await pdf(fs.readFileSync(filePath));
      text = data.text;
    } else if (fileType === ".docx") {
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value;
    } else if (fileType === ".txt") {
      text = fs.readFileSync(filePath, "utf8");
    }
    return text.replace(/\s+/g, " ").trim().slice(0, 12000);
  } catch (err) {
    console.error("Text extraction failed:", err.message);
    return "";
  }
}

function groqFetch(path, options = {}) {
  return fetch(GROQ_URL + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
  });
}

// Account par available models dekh kar ek chat model khud chunna
async function pickModel() {
  const res = await groqFetch("/models");
  if (!res.ok) {
    throw new Error(`Groq models error ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  const ids = (data.data || [])
    .filter((m) => m.active !== false)
    .map((m) => m.id)
    .filter((id) => !/whisper|guard|tts|embed|playai|orpheus|safeguard/i.test(id));
  const prefs = [/llama.*70b/i, /gpt-oss/i, /llama/i, /qwen/i, /kimi/i];
  for (const p of prefs) {
    const found = ids.find((id) => p.test(id));
    if (found) return found;
  }
  if (ids.length) return ids[0];
  throw new Error("No usable Groq model found for this account");
}

function chat(prompt, useJsonMode) {
  const body = {
    model: activeModel,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
  };
  if (useJsonMode) body.response_format = { type: "json_object" };
  return groqFetch("/chat/completions", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

async function callGroq(prompt) {
  if (!activeModel) {
    activeModel = await pickModel();
    console.log("Using Groq model:", activeModel);
  }
  let res = await chat(prompt, true);
  if (res.status === 404) {
    activeModel = await pickModel();
    console.log("Switched to Groq model:", activeModel);
    res = await chat(prompt, true);
  }
  if (res.status === 400) {
    res = await chat(prompt, false); // some models do not support JSON mode
  }
  if (!res.ok) {
    throw new Error(`Groq error ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return data.choices[0].message.content;
}

function parseJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  return JSON.parse(text.slice(start, end + 1));
}

// AI se summary, tags, subject, difficulty lena
async function analyzeResource({ title, description, category, text }) {
  const prompt = `
You are helping a student resource sharing platform.
Analyze the study material below and return ONLY a valid JSON object in exactly this format:
{
  "summary": "4-5 line summary in simple English",
  "tags": ["5 to 8 short lowercase tags"],
  "subject": "one subject name, e.g. Computer Science",
  "difficulty": "Beginner" or "Intermediate" or "Advanced"
}
If the content is empty, use the title, category and description to make your best guess.

Title: ${title || ""}
Category: ${category || ""}
Description: ${description || ""}
Content: ${text || "No text available"}
`;

  const result = parseJson(await callGroq(prompt));
  return {
    summary: String(result.summary || ""),
    tags: Array.isArray(result.tags) ? result.tags.map(String) : [],
    subject: String(result.subject || ""),
    difficulty: String(result.difficulty || ""),
  };
}

module.exports = { extractText, analyzeResource };