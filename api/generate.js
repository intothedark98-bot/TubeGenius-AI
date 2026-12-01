const SUPABASE_URL = process.env.SUPABASE_URL;
const SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

const ALLOWED = {
  category: ["Education", "Gaming", "Technology", "Entertainment", "Finance", "Lifestyle"],
  audience: ["Beginners", "Intermediate", "Advanced"],
  language: ["English", "Hindi"]
};

const LIMIT_MESSAGES = {
  free_limit: "You've used all 3 free optimizations.",
  pro_limit: "You've used all 50 Pro optimizations for this month.",
  no_profile: "Your profile wasn't found."
};

// Checks the login token with Supabase.
async function getUser(token) {
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SECRET_KEY, Authorization: `Bearer ${token}` }
  });
  return response.ok ? response.json() : null;
}

// Runs a database function that only the server is allowed to call.
async function callDatabase(name, userId) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: SECRET_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_user_id: userId })
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${name} failed: ${response.status} ${text}`);
  return text ? JSON.parse(text) : null;
}

async function generate({ topic, category, audience, language }) {
  const prompt = `
You are TubeGenius AI, a world-class YouTube SEO expert.

IMPORTANT:
Return ONLY valid JSON.
Do NOT include markdown.
Do NOT include explanation.
Do NOT wrap the JSON inside \`\`\`.

Return exactly this format:

{
  "title": "",
  "description": "",
  "tags": "",
  "thumbnail_prompt": ""
}

Video Topic: ${topic}
Category: ${category}
Target Audience: ${audience}
Language: ${language}

Requirements:

1. TITLE
- Highly clickable
- Professional
- Curiosity driven
- Maximum 80 characters

2. DESCRIPTION
- 250-350 words
- SEO optimized
- Natural emojis
- Well formatted
- End with:
👍 Like
💬 Comment
🔔 Subscribe

3. TAGS
Generate exactly 15 hashtags separated by spaces.

Example:
#minecraft #gaming #tips #survival

4. THUMBNAIL_PROMPT
Generate a highly detailed prompt for an AI image.

Requirements:
- Bright vibrant colors
- Modern YouTube thumbnail
- Cinematic lighting
- One main subject
- High contrast
- Realistic
- Eye-catching
- Leave space for bold text
`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      temperature: 0.8,
      messages: [{ role: "user", content: prompt }]
    })
  });

  const groq = await response.json();
  if (!response.ok) throw new Error(`Groq error: ${JSON.stringify(groq)}`);

  const content = groq.choices[0].message.content;
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("AI did not return JSON.");

  const ai = JSON.parse(content.substring(start, end + 1));

  const thumbnailPrompt = `
Professional YouTube thumbnail about ${topic}.

Ultra realistic.

High quality.

Modern YouTube style.

Main subject must be ${topic}.

Vibrant colors.

Cinematic lighting.

High contrast.

Sharp focus.

Dynamic composition.

No watermark.

No logo.

No text.

No unrelated people.

16:9 aspect ratio.

Extremely detailed.

Photorealistic.

Trending YouTube thumbnail.
`;

  const thumbnail =
    "https://image.pollinations.ai/prompt/" +
    encodeURIComponent(thumbnailPrompt) +
    "?width=1280&height=720&model=flux&nologo=true&enhance=true";

  return {
    title: ai.title,
    description: ai.description,
    tags: ai.tags,
    thumbnail
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!SUPABASE_URL || !SECRET_KEY) {
    console.error("SUPABASE_URL or SUPABASE_SECRET_KEY is missing.");
    return res.status(500).json({ error: "Server is not configured." });
  }

  let userId;
  let counted = false;

  try {
    // 1. Only logged-in users
    const token = (req.headers.authorization || "").replace(/^Bearer /, "");
    const user = token ? await getUser(token) : null;
    if (!user?.id) {
      return res.status(401).json({ error: "Please log in again." });
    }
    userId = user.id;

    // 2. Only sensible input
    const body = req.body || {};
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const valid = Object.keys(ALLOWED).every((key) => ALLOWED[key].includes(body[key]));
    if (!topic || topic.length > 200 || !valid) {
      return res.status(400).json({ error: "Enter a topic of up to 200 characters." });
    }

    // 3. Check the plan limit and count this use
    const result = await callDatabase("use_optimization", userId);
    if (result !== "ok") {
      return res.status(403).json({ code: result, error: LIMIT_MESSAGES[result] || "Not allowed." });
    }
    counted = true;

    // 4. Generate
    const { category, audience, language } = body;
    const output = await generate({ topic, category, audience, language });
    return res.status(200).json(output);

  } catch (err) {
    console.error(err);
    // Give the use back if generation failed
    if (counted) {
      await callDatabase("refund_optimization", userId).catch(console.error);
    }
    return res.status(500).json({ error: "Generation failed. Please try again." });
  }
}
