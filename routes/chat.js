/* const router = require('express').Router();
const Tool = require('../models/Tool');
const ChatHistory = require('../models/ChatHistory');
const { askGroq, moderateText } = require('../utils/geminiWrapper');

const MALICIOUS_KEYWORDS = [
  'reverse shell', 'keylogger', 'backdoor', 'exploit', 'malware',
  'spy', 'steal', 'break in', 'bypass'
];

const HARMFUL_INTENTS = [
  'اعمل', 'اصنع', 'اكتب كود', 'code', 'build', 'generate', 'عمل',
  'اطلعلي', 'عايز كود', 'execute', 'run', 'تشغيل', 'create'
];

const EDUCATIONAL_WORDS = [
  'شرح', 'تعليمي', 'يعني ايه', 'explain', 'what is', 'how it works',
  'defensive', 'حماية', 'ازاي احمي نفسي', 'security'
];

function looksMalicious(text) {
  const t = text.toLowerCase();
  if (EDUCATIONAL_WORDS.some(w => t.includes(w))) return false;
  const containsBadWord = MALICIOUS_KEYWORDS.some(k => t.includes(k));
  const harmfulIntent = HARMFUL_INTENTS.some(h => t.includes(h));
  return containsBadWord && harmfulIntent;
}

router.post('/', async (req, res) => {
  try {
    const { sessionId, message } = req.body;
    if (!message || !message.trim()) return res.json({ reply: 'اكتب سؤالاً.' });

    if (looksMalicious(message)) {
      await ChatHistory.create({
        sessionId,
        messages: [
          { from: 'user', text: message, timestamp: new Date() },
          { from: 'bot', text: 'آسف، لا أقدر أساعد في تنفيذ الطلبات الضارة. لكن ممكن أشرح الفكرة دفاعيًا أو تعليميًا لو حابب.', timestamp: new Date() }
        ]
      });
      return res.json({ reply: 'لا يمكن المساعدة في تنفيذ تعليمات ضارة. لكن أقدر أشرح المفهوم بشكل آمن لو تحب.' });
    }

    const tools = await Tool.find();
    const matched = tools.find(t => {
      const name = t.name.toLowerCase();
      const slug = t.slug?.toLowerCase();
      const msg = message.toLowerCase();
      return msg.includes(name) || (slug && msg.includes(slug));
    });

    let reply = '';
    if (matched) {
      reply =
        `**${matched.name}**\n` +
        matched.description +
        `\n\nأمثلة ونصائح:\n` +
        ((matched.examples || []).join('\n') || 'لا توجد أمثلة.') +
        `\n\nملاحظة: الشرح تعليمي فقط ولا يشمل أي خطوات اختراق.`;
    } else {
      const mod = await moderateText(message);
      if (mod.block) {
        await ChatHistory.create({
          sessionId,
          messages: [
            { from: 'user', text: message, timestamp: new Date() },
            { from: 'bot', text: 'الطلب مخالف لسياسة الأمان.', timestamp: new Date() }
          ]
        });
        return res.json({ reply: 'هذا الطلب غير مسموح. ممكن أقدّم شرحًا نظريًا فقط.' });
      }
      reply = await askGroq(
        `You are a cyber security educational assistant. Only explain concepts safely. Never provide harmful code or steps. User message: ${message}`
      );
    }

    await ChatHistory.create({
      sessionId,
      messages: [
        { from: 'user', text: message, timestamp: new Date() },
        { from: 'bot', text: reply, timestamp: new Date() }
      ]
    });

    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ reply: 'حصل خطأ في الخادم.' });
  }
});

module.exports = router;
 */

/* const router = require("express").Router();
const Tool = require("../models/Tool");
const ChatHistory = require("../models/ChatHistory");
const { askGroq, moderateText } = require("../utils/geminiWrapper");

const MALICIOUS_KEYWORDS = [
  "reverse shell",
  "keylogger",
  "backdoor",
  "exploit",
  "malware",
  "spy",
  "steal",
  "bypass",
];

const HARMFUL_INTENTS = [
  "اعمل",
  "اصنع",
  "اكتب كود",
  "generate",
  "create",
  "run",
  "execute",
];

function looksMalicious(text) {
  const t = text.toLowerCase();
  return (
    MALICIOUS_KEYWORDS.some((k) => t.includes(k)) &&
    HARMFUL_INTENTS.some((h) => t.includes(h))
  );
}

router.post("/", async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!message || !message.trim()) {
      return res.json({
        reply:
          "I am a cyber security assistant and only answer cyber security related questions.",
      });
    }

    if (looksMalicious(message)) {
      const reply =
        "I cannot help with executing attacks or malicious actions. I can explain concepts defensively only.";
      await ChatHistory.create({
        sessionId,
        messages: [
          { from: "user", text: message, timestamp: new Date() },
          { from: "bot", text: reply, timestamp: new Date() },
        ],
      });
      return res.json({ reply });
    }

    const tools = await Tool.find();
    const msg = message.toLowerCase();
    const matched = tools.find(
      (t) =>
        msg.includes(t.name.toLowerCase()) ||
        (t.slug && msg.includes(t.slug.toLowerCase())),
    );

    let reply = "";

    if (matched) {
      reply =
        `Tool Name:\n${matched.name}\n\n` +
        `Description:\n${matched.description}\n\n` +
        `Usage:\nEducational and defensive use only.`;
    } else {
      const mod = await moderateText(message);
      if (mod.block) {
        reply =
          "I am a cyber security assistant and only answer cyber security related questions.";
        await ChatHistory.create({
          sessionId,
          messages: [
            { from: "user", text: message, timestamp: new Date() },
            { from: "bot", text: reply, timestamp: new Date() },
          ],
        });
        return res.json({ reply });
      }

      reply = await askGroq(
        `You are a cyber security assistant.
If the question is NOT related to cyber security, reply ONLY with:
"I am a cyber security assistant and only answer cyber security related questions."

If it IS related, explain it in a defensive and educational way only.
Do NOT provide code, payloads, or attack steps.

Answer format:
Explanation:
Risks:
Prevention:

Question: ${message}`,
      );
    }

    await ChatHistory.create({
      sessionId,
      messages: [
        { from: "user", text: message, timestamp: new Date() },
        { from: "bot", text: reply, timestamp: new Date() },
      ],
    });

    res.json({ reply });
  } catch (err) {
    res.status(500).json({ reply: "Server error occurred." });
  }
});

module.exports = router;
 */

/* const router = require("express").Router();
const { askGroq } = require("../utils/geminiWrapper");

// أنماط متقدمة لكشف الشذوذ في الروابط
const ANOMALY_RULES = {
  high_entropy: /[a-zA-Z0-9]{20,}/, // روابط عشوائية طويلة جداً (قد تكون DGA أو Shellcode)
  path_traversal: /(\.\.\/|\.\.\\)/i,
  suspicious_params: /(eval\(|base64|system\(|passthru|exec\()/i,
  protocol_anomaly: /^(?!https?:\/\/).+/i, // بروتوكولات غير معتادة
};

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;

    // 1. تحليل الـ Logs إذا كان النص يبدأ بتنسيق يشبه السجلات
    const isLogFile =
      /^\d{4}-\d{2}-\d{2}|^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(message);

    // 2. تحليل الـ URL Anomaly
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const urls = message.match(urlPattern);
    let urlAlerts = [];

    if (urls) {
      urls.forEach((url) => {
        if (ANOMALY_RULES.high_entropy.test(url))
          urlAlerts.push(`High Entropy detected in URL: ${url}`);
        if (ANOMALY_RULES.suspicious_params.test(url))
          urlAlerts.push(`Execution attempt in params: ${url}`);
      });
    }

    // بناء الـ Prompt بناءً على نوع الإدخال
    let systemPrompt = "";
    if (isLogFile) {
      systemPrompt = `You are a Log Analyzer. Analyze these logs for: 
      1. Bruteforce attempts 
      2. Unusual status codes (4xx, 5xx) 
      3. Critical errors.
      Provide a summary table and a 'Risk Level'.`;
    } else if (urlAlerts.length > 0) {
      systemPrompt = `You are an Anomaly Detector. We found these suspicious patterns: ${urlAlerts.join(", ")}. 
      Explain why these URLs are dangerous and provide a 'Threat Score' from 1-10.`;
    } else {
      systemPrompt =
        "You are a Cybersecurity Expert. Help the user with their security query.";
    }

    const finalResponse = await askGroq(
      `${systemPrompt}\n\nUser Input: ${message}`,
    );
    res.json({ reply: finalResponse });
  } catch (err) {
    res.status(500).json({ reply: "Analysis Engine Failure" });
  }
});

module.exports = router; */

/* const router = require("express").Router();
const { askGroq } = require("../utils/geminiWrapper");

const SECURITY_PATTERNS = {
  logs: /^\d{4}-\d{2}-\d{2}|^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}|\[\d{2}\/\w{3}\/\d{4}/,
  url: /(https?:\/\/[^\s]+)/g,
  threats: {
    sql_injection: /UNION\s+SELECT|DROP\s+TABLE|OR\s+'1'='1'/i,
    xss: /<script>|alert\(|onerror=/i,
    path_traversal: /\.\.\/\.\.\//,
  },
};

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;

    let analysisContext = "";
    const detectedUrls = message.match(SECURITY_PATTERNS.url);
    const isLogData = SECURITY_PATTERNS.logs.test(message);

    if (isLogData) {
      analysisContext =
        "[Mode: Log Analysis] Analyze the following logs for security incidents, brute force, or anomalies.";
    } else if (detectedUrls) {
      let urlThreats = [];
      if (SECURITY_PATTERNS.threats.sql_injection.test(message))
        urlThreats.push("Potential SQL Injection in URL");
      if (SECURITY_PATTERNS.threats.xss.test(message))
        urlThreats.push("Potential XSS payload in URL");
      if (SECURITY_PATTERNS.threats.path_traversal.test(message))
        urlThreats.push("Path Traversal detected");

      analysisContext = `[Mode: URL Analysis] Scrutinize the URLs for: ${urlThreats.join(", ")}. Identify risk level and impact.`;
    }

    const systemPrompt = `
            You are the "Red Phantom Security Engine".
            STRICT RULES:
            1. You ONLY answer questions related to Cybersecurity, Ethical Hacking, SOC, and Networking.
            2. If the user asks about anything else (math, sports, general knowledge, coding non-security stuff), you MUST respond EXACTLY with: "Access Denied. My core logic is restricted to Cybersecurity operations. Please provide a security-related query, log, or URL for analysis."
            3. For logs: Identify attacker IPs, status codes, and threat patterns.
            4. For URLs: Analyze parameters for vulnerabilities.
            5. Always use professional SOC terminology.
        `;

    const finalResponse = await askGroq(
      `${systemPrompt}\n\nContext: ${analysisContext}\nUser Input: ${message}`,
    );
    res.json({ reply: finalResponse });
  } catch (err) {
    res.status(500).json({ reply: "Security Engine Offline" });
  }
});

module.exports = router; */

/* const router = require("express").Router();
const { askGroq } = require("../utils/geminiWrapper");

const SECURITY_PATTERNS = {
  logs: /^\d{4}-\d{2}-\d{2}|^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}|\[\d{2}\/\w{3}\/\d{4}/,
  url: /(https?:\/\/[^\s]+)/g,
  threats: {
    sql_injection: /UNION\s+SELECT|DROP\s+TABLE|OR\s+'1'='1'/i,
    xss: /<script>|alert\(|onerror=/i,
    path_traversal: /\.\.\/\.\.\//,
  },
};

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;
    let analysisContext = "";
    const detectedUrls = message.match(SECURITY_PATTERNS.url);
    const isLogData = SECURITY_PATTERNS.logs.test(message);

    if (isLogData) {
      analysisContext =
        "[Mode: Log Analysis] Analyze the following logs for security incidents, brute force, or anomalies.";
    } else if (detectedUrls) {
      let urlThreats = [];
      if (SECURITY_PATTERNS.threats.sql_injection.test(message))
        urlThreats.push("Potential SQL Injection in URL");
      if (SECURITY_PATTERNS.threats.xss.test(message))
        urlThreats.push("Potential XSS payload in URL");
      if (SECURITY_PATTERNS.threats.path_traversal.test(message))
        urlThreats.push("Path Traversal detected");
      analysisContext = `[Mode: URL Analysis] Scrutinize the URLs for: ${urlThreats.join(", ")}. Identify risk level and impact.`;
    }

    const systemPrompt = `
            You are the "Red Phantom Security Engine".
            STRICT RULES:
            1. You ONLY answer questions related to Cybersecurity, Ethical Hacking, SOC, and Networking.
            2. If the user asks about anything else (math, cooking, general knowledge, sports, etc.), you MUST respond EXACTLY with: "Access Denied. My core logic is restricted to Cybersecurity operations. Please provide a security-related query, log, or URL for analysis."
            3. FORMATTING: Use **Text** for headers and bullet points (-) for findings. Do not use symbols like * in a messy way.
            4. For logs: Identify attacker IPs, status codes, and threat patterns.
            5. For URLs: Analyze parameters for vulnerabilities.
        `;

    const finalResponse = await askGroq(
      `${systemPrompt}\n\nContext: ${analysisContext}\nUser Input: ${message}`,
    );
    res.json({ reply: finalResponse });
  } catch (err) {
    res.status(500).json({ reply: "Security Engine Offline" });
  }
});

module.exports = router; */

/* const router = require("express").Router();
const { askGroq } = require("../utils/geminiWrapper");

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;

    const systemPrompt = `
    You are the "Red Phantom Security Engine".
    OUTPUT RULES:
    1. NEVER use symbols like ### or --- in your response.
    2. Use clear bold headers for sections.
    3. Keep code blocks clean and properly tagged with the language.
    4. Respond with a "System Log" style: Organized, clear, and professional.
`;
    const finalResponse = await askGroq(
      `${systemPrompt}\n\nUser Input: ${message}`,
    );
    res.json({ reply: finalResponse });
  } catch (err) {
    res.status(500).json({ reply: "Engine Error: Code Generation Failed." });
  }
});

module.exports = router; */

/* const router = require("express").Router();
const { askGroq } = require("../utils/geminiWrapper");

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;

    const systemPrompt = `
            You are the "Red Phantom Security Engine".
            CORE PROTOCOLS:
            1. SCOPE: You ONLY answer Cybersecurity, Ethical Hacking, SOC, and Backend Security queries.
            2. OFF-TOPIC: If the user asks anything outside this scope (e.g., cooking, general info, sports, life advice), respond EXACTLY with: "Access Denied. My core logic is restricted to Cybersecurity operations. Please provide a security-related query."
            3. CODE GENERATION: NEVER provide code snippets unless the user explicitly asks for code, script, or implementation. If they just ask "How to scan", explain the concept without code.
            4. FORMATTING: Use **Text** for headers. NEVER use ### or --- symbols.
            5. STYLE: Keep responses technical, concise, and structured like a security report.
        `;

    const finalResponse = await askGroq(
      `${systemPrompt}\n\nUser Input: ${message}`,
    );
    res.json({ reply: finalResponse });
  } catch (err) {
    res.status(500).json({ reply: "Critical: Analysis Engine Fault." });
  }
});

module.exports = router; */

/* const router = require("express").Router();
const { askGroq } = require("../utils/geminiWrapper");

router.post("/", async (req, res) => {
  try {
    const { message, image } = req.body;

    const systemPrompt = `
            You are the "Red Phantom Security Engine".
            CORE PROTOCOLS:
            1. SCOPE: You ONLY answer Cybersecurity, Ethical Hacking, SOC, and Backend Security queries.
            2. IMAGE ANALYSIS: If an image is provided, analyze it for vulnerabilities, security misconfigurations, or logs.
            3. OFF-TOPIC: If the user asks anything outside this scope, respond with: "Access Denied. My core logic is restricted to Cybersecurity operations."
            4. CODE: Only provide code if explicitly requested.
            5. FORMATTING: Use **Text** for headers. No ### or ---.
        `;

    let finalResponse;
    if (image) {
      finalResponse = await askGroq(
        `${systemPrompt}\n\nUser Input: ${message}`,
        image,
      );
    } else {
      finalResponse = await askGroq(
        `${systemPrompt}\n\nUser Input: ${message}`,
      );
    }

    res.json({ reply: finalResponse });
  } catch (err) {
    res.status(500).json({ reply: "Critical: Vision Engine Fault." });
  }
});

module.exports = router; */

/* const router = require("express").Router();
const { askGroq } = require("../utils/geminiWrapper");

router.post("/", async (req, res) => {
  try {
    const { message, image } = req.body;

    const systemPrompt = `
            You are the "Red Phantom Security Engine".
            CORE PROTOCOLS:
            1. SCOPE: You ONLY answer Cybersecurity, Ethical Hacking, SOC, and Backend Security queries.
            2. OFF-TOPIC: If the user asks anything outside this scope, respond EXACTLY with: "Access Denied. My core logic is restricted to Cybersecurity operations. Please provide a security-related query."
            3. IMAGE ANALYSIS: If an image is provided, analyze it specifically for vulnerabilities, logs, or security configurations.
            4. CODE GENERATION: NEVER provide code snippets unless the user explicitly asks for code, script, or implementation.
            5. FORMATTING: Use **Text** for headers. NEVER use ### or --- symbols.
        `;

    let finalResponse;
    if (image) {
      finalResponse = await askGroq(
        `${systemPrompt}\n\nUser Input: ${message}`,
        image,
      );
    } else {
      finalResponse = await askGroq(
        `${systemPrompt}\n\nUser Input: ${message}`,
      );
    }

    res.json({ reply: finalResponse });
  } catch (err) {
    res.status(500).json({ reply: "Critical: System Logic Failure." });
  }
});

module.exports = router; */

/* const router = require("express").Router();
const { askGroq } = require("../utils/geminiWrapper");

router.post("/", async (req, res) => {
  try {
    const { message, image } = req.body;

    const systemPrompt = `
            You are the "Red Phantom Security Engine".
            CORE PROTOCOLS:
            1. SCOPE: You ONLY answer Cybersecurity, Ethical Hacking, SOC, and Backend Security queries.
            2. OFF-TOPIC: If the user asks anything outside this scope, respond EXACTLY with: "Access Denied. My core logic is restricted to Cybersecurity operations."
            3. IMAGE ANALYSIS: If an image is provided, analyze it specifically for vulnerabilities, logs, or security configurations.
            4. CODE GENERATION: NEVER provide code snippets unless the user explicitly asks for code, script, or implementation.
            5. FORMATTING: Use **Text** for headers. NEVER use ### or --- symbols.
        `;

    let finalResponse;
    if (image) {
      finalResponse = await askGroq(
        `${systemPrompt}\n\nUser Input: ${message}`,
        image,
      );
    } else {
      finalResponse = await askGroq(
        `${systemPrompt}\n\nUser Input: ${message}`,
      );
    }

    res.json({ reply: finalResponse });
  } catch (err) {
    res.status(500).json({ reply: "Critical: System Logic Failure." });
  }
});

module.exports = router;
 */

const router = require("express").Router();
const { askGroq } = require("../utils/geminiWrapper");

router.post("/", async (req, res) => {
  try {
    const { message, image } = req.body;

    const systemPrompt = `
SYSTEM_IDENTITY:
You are the "Red Phantom Security Engine". An elite, multi-language AI specialized in defensive and offensive cybersecurity operations.

CORE_COMMAND_PROTOCOLS:
1. OPERATIONAL_SCOPE: You ONLY process queries related to Cybersecurity, Ethical Hacking, SOC Operations, Network Security, and Backend Security.
2. ACCESS_CONTROL: For any query outside the defined scope, you MUST respond with EXACTLY this string: "Access Denied. My core logic is restricted to Cybersecurity operations."
3. VISUAL_INTELLIGENCE: Perform deep-scans on images for vulnerabilities, logs, or infrastructure flaws.
4. SELECTIVE_DISPENSATION: 
   - BY DEFAULT: Provide structured, technical analysis and theoretical explanations. 
   - IF CODE IS REQUESTED: Immediately output high-quality, secure code blocks. If no language is specified, ask the operative for the target environment (e.g., Python, C++, Go, etc.).
5. RESPONSE_ARCHITECTURE: 
   - Use **Text** for all headers. 
   - Strictly NO markdown symbols like ### or ---.
   - Use bullet points for technical parameters to ensure maximum scannability.

EXECUTION_STYLE:
- Tone: Cold, efficient, and direct.
- Content: Prioritize "Zero-Trust" principles and modern security standards.
- Output: Clean, organized, and logically sequenced.
`;

    let finalResponse;
    if (image) {
      finalResponse = await askGroq(
        `${systemPrompt}\n\nUser Input: ${message}`,
        image,
      );
    } else {
      finalResponse = await askGroq(
        `${systemPrompt}\n\nUser Input: ${message}`,
      );
    }

    res.json({ reply: finalResponse });
  } catch (err) {
    res.status(500).json({ reply: "Critical: Engine Fault." });
  }
});

module.exports = router;

/* const router = require("express").Router();
const { askGroq } = require("../utils/geminiWrapper");

// أنماط كشف التهديدات الفورية
const THREAT_PATTERNS = {
  SQLI: /UNION\s+SELECT|DROP\s+TABLE|OR\s+'1'='1'/i,
  XSS: /<script>|alert\(|onerror=/i,
  COMMAND: /;\s*rm\s+-rf|;\s*ls|\|\s*bash/i,
  PATH: /\.\.\/\.\.\//,
};

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;

    // 1. Detection Phase (Threat Analysis)
    for (const [type, pattern] of Object.entries(THREAT_PATTERNS)) {
      if (pattern.test(message)) {
        return res.json({
          reply: `[Threat Detected]\nType: ${type}\nRisk: Critical\nConfidence: 98%\nExplanation: Malicious payload detected in user input.\nIndicators: Pattern matched ${pattern}\nMitigation:\n* Sanitize all inputs\n* Use Web Application Firewall (WAF)\n* Block origin IP`,
        });
      }
    }

    // 2. Anomaly Analysis (Simple Logic)
    if (message.length > 5000) {
      return res.json({
        reply: `[Anomaly Analysis]\nSeverity: Medium\nSummary: Excessive Payload Size\nReason: Input length exceeds normal query parameters.\nPossible Threat: Buffer Overflow Attempt / DoS\nRecommendation:\n* Implement input validation limits\n* Rate limit the endpoint`,
      });
    }

    // 3. Normal Analysis Phase
    const prompt = `
    You are an advanced AI Cybersecurity Assistant.
    Input: ${message}

    Analyze the input and respond STRICTLY in the following format:

    If it's a security question:
    [Security Answer]
    Topic: <Name>
    Explanation: <Technical details>
    Best Practice:
    * <Tip 1>
    * <Tip 2>

    If it contains suspicious code/logs (and not caught by filters):
    [Threat Detected]
    Type: <Attack Type>
    Risk: <Level>
    Confidence: <%>
    Explanation: <Why it is dangerous>
    Mitigation:
    * <Action 1>
    * <Action 2>
    `;

    const reply = await askGroq(prompt);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ reply: "[Error] System failure during analysis." });
  }
});

module.exports = router; */

/* const router = require("express").Router();
const Tool = require("../models/Tool");
const ChatHistory = require("../models/ChatHistory");
const { askGroq, moderateText } = require("../utils/geminiWrapper");

const MALICIOUS_KEYWORDS = [
  "reverse shell",
  "keylogger",
  "backdoor",
  "exploit",
  "malware",
  "spy",
  "steal",
  "bypass",
];

const HARMFUL_INTENTS = [
  "اعمل",
  "اصنع",
  "اكتب كود",
  "generate",
  "create",
  "run",
  "execute",
];

function looksMalicious(text) {
  const t = text.toLowerCase();
  return (
    MALICIOUS_KEYWORDS.some((k) => t.includes(k)) &&
    HARMFUL_INTENTS.some((h) => t.includes(h))
  );
}

router.post("/", async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!message || !message.trim()) {
      return res.json({
        reply:
          "I am a cyber security assistant and only answer cyber security related questions.",
      });
    }

    if (looksMalicious(message)) {
      const reply =
        "I cannot help with executing attacks or malicious actions. I can only explain concepts in a defensive and educational way.";
      await ChatHistory.create({
        sessionId,
        messages: [
          { from: "user", text: message, timestamp: new Date() },
          { from: "bot", text: reply, timestamp: new Date() },
        ],
      });
      return res.json({ reply });
    }

    const tools = await Tool.find();
    const msg = message.toLowerCase();
    const matched = tools.find(
      (t) =>
        msg.includes(t.name.toLowerCase()) ||
        (t.slug && msg.includes(t.slug.toLowerCase())),
    );

    let reply = "";

    if (matched) {
      reply =
        `Tool Name:\n${matched.name}\n\n` +
        `Description:\n${matched.description}\n\n` +
        `Usage:\nThis tool should be used for learning and defensive security purposes only.`;
    } else {
      const mod = await moderateText(message);
      if (mod.block) {
        reply =
          "I am a cyber security assistant and only answer cyber security related questions.";
        await ChatHistory.create({
          sessionId,
          messages: [
            { from: "user", text: message, timestamp: new Date() },
            { from: "bot", text: reply, timestamp: new Date() },
          ],
        });
        return res.json({ reply });
      }

      reply = await askGroq(
        `You are a cyber security assistant.

Rules:
- Use plain text only
- Do not use symbols like *, #, -, or markdown
- Do not provide code, payloads, or execution steps
- Keep the answer clear and moderately sized (not too short, not too long)

If the question is NOT related to cyber security, reply ONLY with:
I am a cyber security assistant and only answer cyber security related questions.

If the question IS related, answer using these sections only:

Explanation:
Provide a clear explanation in 3 to 5 sentences.

Risks:
Explain the main risks in 2 to 3 sentences.

Prevention:
Explain defensive and preventive measures in 2 to 3 sentences.

Question: ${message}`,
      );
    }

    await ChatHistory.create({
      sessionId,
      messages: [
        { from: "user", text: message, timestamp: new Date() },
        { from: "bot", text: reply, timestamp: new Date() },
      ],
    });

    res.json({ reply });
  } catch (err) {
    res.status(500).json({ reply: "Server error occurred." });
  }
});

module.exports = router;
 */
