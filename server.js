const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { URL } = require("node:url");

// Load settings from .env (see .env.example). Variables already set in the
// environment win, and a missing .env file is fine.
try {
  process.loadEnvFile(path.join(__dirname, ".env"));
} catch (error) {
  if (error.code !== "ENOENT") {
    throw error;
  }
}

const port = Number(process.env.PORT || 3000);
const rootDir = __dirname;
const geminiApiKey = process.env.GEMINI_API_KEY;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

const itinerarySchema = {
  type: "object",
  properties: {
    destination: { type: "string" },
    summary: { type: "string" },
    days: {
      type: "array",
      items: {
        type: "object",
        properties: {
          day: { type: "integer" },
          title: { type: "string" },
          summary: { type: "string" },
          morning: { type: "string" },
          afternoon: { type: "string" },
          evening: { type: "string" }
        },
        required: ["day", "title", "summary", "morning", "afternoon", "evening"]
      }
    },
    packing: {
      type: "array",
      items: { type: "string" }
    },
    budgetNotes: { type: "string" }
  },
  required: ["destination", "summary", "days", "packing", "budgetNotes"]
};

function buildGeminiPrompt(body) {
  const destination = body.destination || {};
  const days = Number(body.days || 3);
  const pace = body.pace || "balanced";
  const budget = body.budget || "mid-range";

  return `You are creating a premium travel itinerary for a modern travel planner app.
Return only valid JSON that matches the requested schema.

Destination:
- Name: ${destination.name || "Unknown"}
- State: ${destination.state || "Unknown"}
- Region: ${destination.region || "Unknown"}
- Style: ${destination.style || "Unknown"}
- Budget: ${budget}
- Pace: ${pace}
- Trip length: ${days} days

Destination details:
${destination.description || ""}

Highlights:
${Array.isArray(destination.highlights) ? destination.highlights.map((item) => `- ${item}`).join("\n") : ""}

Existing ideas:
${Array.isArray(destination.itinerary) ? destination.itinerary.map((item) => `- ${item}`).join("\n") : ""}

Requirements:
- Make the plan specific to the destination.
- Keep the tone premium, concise, and visually useful.
- Include a short destination summary.
- Return exactly ${days} day objects.
- Each day should include morning, afternoon, and evening sections.
- Include a packing array with 5 to 7 practical items.
- Include one short budgetNotes string.
`;
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function serveStaticFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] || "application/octet-stream";

  fs.readFile(filePath)
    .then((content) => {
      res.writeHead(200, { "Content-Type": contentType });
      res.end(content);
    })
    .catch(() => {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
    });
}

async function handleGeminiRequest(req, res) {
  if (!geminiApiKey) {
    sendJson(res, 500, {
      error: "GEMINI_API_KEY is not set on the server."
    });
    return;
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }

  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    sendJson(res, 400, { error: "Invalid JSON payload." });
    return;
  }

  const prompt = buildGeminiPrompt(body);

  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": geminiApiKey
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: itinerarySchema,
          temperature: 0.6,
          maxOutputTokens: 2048
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      sendJson(res, 502, {
        error: "Gemini request failed.",
        details: errorText
      });
      return;
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = {
        destination: body.destination?.name || "Trip",
        summary: text,
        days: [],
        packing: [],
        budgetNotes: ""
      };
    }

    sendJson(res, 200, {
      ...parsed,
      prompt
    });
  } catch (error) {
    sendJson(res, 500, {
      error: "Unable to generate itinerary.",
      details: error.message
    });
  }
}

async function handlePlaceSearch(req, res, url) {
  const query = url.searchParams.get("q");
  if (!query) {
    sendJson(res, 400, { error: "Missing q parameter." });
    return;
  }

  const limit = Math.max(1, Math.min(10, Number(url.searchParams.get("limit") || 6)));
  const nominatimUrl = new URL("https://nominatim.openstreetmap.org/search");
  nominatimUrl.searchParams.set("format", "jsonv2");
  nominatimUrl.searchParams.set("addressdetails", "1");
  nominatimUrl.searchParams.set("limit", String(limit));
  nominatimUrl.searchParams.set("q", query);
  nominatimUrl.searchParams.set("countrycodes", "in");
  nominatimUrl.searchParams.set("accept-language", "en");

  try {
    const response = await fetch(nominatimUrl, {
      headers: {
        "User-Agent": "SafarTravelPlanner/1.0 (local prototype)",
        "Referer": `http://localhost:${port}/`
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      sendJson(res, 502, {
        error: "Nominatim search failed.",
        details: errorText
      });
      return;
    }

    const results = await response.json();
    sendJson(res, 200, results);
  } catch (error) {
    sendJson(res, 500, {
      error: "Unable to search places.",
      details: error.message
    });
  }
}

async function handlePlaceReverse(req, res, url) {
  const lat = url.searchParams.get("lat");
  const lon = url.searchParams.get("lon");

  if (!lat || !lon) {
    sendJson(res, 400, { error: "Missing lat or lon parameter." });
    return;
  }

  const nominatimUrl = new URL("https://nominatim.openstreetmap.org/reverse");
  nominatimUrl.searchParams.set("format", "jsonv2");
  nominatimUrl.searchParams.set("lat", lat);
  nominatimUrl.searchParams.set("lon", lon);
  nominatimUrl.searchParams.set("addressdetails", "1");
  nominatimUrl.searchParams.set("accept-language", "en");

  try {
    const response = await fetch(nominatimUrl, {
      headers: {
        "User-Agent": "SafarTravelPlanner/1.0 (local prototype)",
        "Referer": `http://localhost:${port}/`
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      sendJson(res, 502, {
        error: "Nominatim reverse lookup failed.",
        details: errorText
      });
      return;
    }

    const result = await response.json();
    sendJson(res, 200, result);
  } catch (error) {
    sendJson(res, 500, {
      error: "Unable to reverse lookup place.",
      details: error.message
    });
  }
}

// Maps a decoded URL path to a file inside rootDir. Returns null for paths
// that escape the project folder or point at dotfiles such as .env or .git.
function resolveStaticPath(pathname) {
  const filePath = path.join(rootDir, pathname === "/" ? "/index.html" : pathname);
  const relativePath = path.relative(rootDir, filePath);

  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    return null;
  }

  if (relativePath.split(path.sep).some((segment) => segment.startsWith("."))) {
    return null;
  }

  return filePath;
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || `localhost:${port}`}`);

  let pathname;
  try {
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad request");
    return;
  }

  if (pathname === "/api/itinerary" && req.method === "POST") {
    await handleGeminiRequest(req, res);
    return;
  }

  if (pathname === "/api/places/search" && req.method === "GET") {
    await handlePlaceSearch(req, res, requestUrl);
    return;
  }

  if (pathname === "/api/places/reverse" && req.method === "GET") {
    await handlePlaceReverse(req, res, requestUrl);
    return;
  }

  const filePath = resolveStaticPath(pathname);
  if (!filePath) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  try {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) {
      serveStaticFile(res, path.join(filePath, "index.html"));
      return;
    }
  } catch {
    // fall through to 404
  }

  serveStaticFile(res, filePath);
});

if (require.main === module) {
  server.listen(port, () => {
    console.log(`Safar is running at http://localhost:${port}`);
  });
}

module.exports = { server };
