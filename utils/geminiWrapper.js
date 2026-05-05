/* const axios = require('axios');

async function askGemini(text) {
  try {
    const resp = await axios.post(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
      {
        contents: [
          {
            parts: [
              { text }
            ]
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': process.env.GEMINI_API_KEY
        }
      }
    );

    const output =
      resp.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'لا يوجد رد من Gemini';

    return output;

  } catch (e) {
    console.error('Gemini API error:', e.response?.data || e.message);
    return `خطأ من Gemini: ${
      e.response?.data?.error?.message || e.message
    }`;
  }
}

async function moderateText(text) {
  return { block: false, meta: null };
}

module.exports = { askGemini, moderateText };
 */
/*
 */

const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

async function askGroq(text) {
  try {
    const response = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: text }],
      temperature: 0.2, // درجة حرارة منخفضة لضمان الدقة التقنية
    });

    return response.choices[0].message.content || "No response from AI.";
  } catch (e) {
    console.error("Groq API error:", e.message);
    return `Error Groq: ${e.message}`;
  }
}

module.exports = { askGroq };

/* const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

async function askGroq(text) {
  try {
    const response = await client.responses.create({
      model: "openai/gpt-oss-20b",
      input: text,
    });

    const output = response.output_text || "There is no response from Groq";
    return output;
  } catch (e) {
    console.error("Groq API error:", e.message || e);
    return `Error Groq: ${e.message || e}`;
  }
}

async function moderateText(text) {
  return { block: false, meta: null };
}

module.exports = { askGroq, moderateText };
 */
