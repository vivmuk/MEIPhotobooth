import express from "express";
import dotenv from "dotenv";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT || 3100);

const DEFAULT_MODEL = process.env.VENICE_IMAGE_EDIT_MODEL || "qwen-edit";

const MODELS = {
  "qwen-edit":            { name: "Qwen Edit",       shortName: "Qwen", icon: "⚡", price: 0.04, ratios: ["auto","1:1","3:2","16:9","21:9","9:16","2:3","3:4","4:5"] },
  "grok-imagine-edit":    { name: "Grok Imagine",    shortName: "Grok", icon: "🧠", price: 0.04, ratios: ["auto","1:1","3:2","16:9","21:9","9:16","2:3","3:4","4:5"] },
  "nano-banana-2-edit":   { name: "Nano Banana 2",   shortName: "Nano", icon: "🍌", price: 0.10, ratios: ["auto","1:1","3:2","16:9","21:9","9:16","2:3","3:4","4:5"] },
  "nano-banana-pro-edit": { name: "Nano Banana Pro",  shortName: "Pro",  icon: "👑", price: 0.18, ratios: ["auto","1:1","3:2","16:9","21:9","9:16","2:3","3:4","4:5"] },
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: (Number(process.env.MAX_UPLOAD_MB || 12) || 12) * 1024 * 1024,
  },
});

const PRESETS = {
  lobster_dock: {
    label: "Lobster Dock",
    icon: "🦞",
    prompt: "Photo of every person in the image on a New England lobster dock at golden hour. Fun cartoon lobsters in the background — peeking from traps, waving claws, wearing tiny captain hats. Lobster traps, harbor boats, warm cinematic lighting, vibrant colors. Preserve each person's face and likeness exactly.",
  },
  watercolor_boston: {
    label: "Watercolor Boston",
    icon: "🎨",
    prompt: "Watercolor painting of every person in the image with the Boston skyline behind them — Zakim Bridge, Custom House Tower, harbor sailboats. Soft pastel watercolor brush strokes, warm amber sunset, dreamy atmosphere, everyone smiling warmly. Preserve each person's face and likeness exactly.",
  },
  hand_caricature: {
    label: "Caricature",
    icon: "✏️",
    prompt: "Hand-painted caricature of every person in the image with playful exaggerated proportions. New England lobster harbor background, fishing boats, lobster traps, colorful buoys. Bright cheerful colors, fun expressions, everyone smiling brightly. Preserve each person's face and likeness exactly.",
  },
  hollywood_poster: {
    label: "Movie Poster",
    icon: "🎬",
    prompt: "Dramatic Hollywood movie poster featuring every person in the image. Cinematic lighting, bold colors, shallow depth of field, heroic poses. Title 'MEI 2026' in bold cinematic metallic lettering at the bottom. Film grain, dramatic sky, lens flare. Preserve each person's face and likeness exactly.",
  },
  ghibli_cartoon: {
    label: "Cartoon",
    icon: "🌸",
    prompt: "Studio Ghibli anime style portrait of every person in the image. Soft hand-painted watercolor textures, warm nostalgic lighting, gentle pastel colors, detailed expressive eyes, whimsical background with floating clouds and lush greenery. Preserve each person's recognizable face features and likeness exactly.",
  },
  team_banner: {
    label: "Team Banner",
    icon: "🚩",
    prompt: "Every person in the image standing together on the deck of an epic pirate ship, sails billowing in the wind, ocean waves crashing around the hull. A large pirate-style banner reads '{{TEAM_NAME}}' in bold gold lettering on weathered canvas, 'MEI 2026' below. Dramatic sunset sky, adventurous atmosphere. Preserve each person's face and likeness exactly.",
  },
  ai_future: {
    label: "AI Future",
    icon: "🤖",
    prompt: "Every person in the image in a futuristic cyberpunk city. Neon buildings, robotic lobster drones flying overhead, neon reflections on wet streets. Glowing neon sign reads 'Made with ❤️ by Medical AI'. Preserve each person's face and likeness exactly.",
  },
};

function getSafeAspectRatio(requested, modelId) {
  const model = MODELS[modelId];
  if (!model) return "auto";
  if (model.ratios.includes(requested)) return requested;
  const fallbacks = ["4:5", "3:4", "auto", "1:1"];
  return fallbacks.find((r) => model.ratios.includes(r)) || model.ratios[0];
}

function buildPrompt({ presetKey, teamName = "", customPrompt = "" }) {
  if (presetKey === "custom" && customPrompt) {
    return customPrompt.slice(0, 1500);
  }
  const preset = PRESETS[presetKey];
  if (!preset) return "Transform this photo with a fun nautical coastal theme.";
  const finalTeamName = String(teamName || "").trim() || "YOUR TEAM";
  return preset.prompt.replaceAll("{{TEAM_NAME}}", finalTeamName);
}

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "mei-photobooth" });
});

app.get("/api/config", (_req, res) => {
  const publicPresets = Object.entries(PRESETS)
    .filter(([key]) => key !== "ai_future")
    .map(([key, value]) => ({
      key,
      label: value.label,
      icon: value.icon,
    }));

  const modelList = Object.entries(MODELS).map(([id, m]) => ({
    id,
    name: m.name,
    shortName: m.shortName,
    icon: m.icon,
    price: m.price,
  }));

  res.json({
    presets: publicPresets,
    models: modelList,
    defaultModel: DEFAULT_MODEL,
  });
});

app.post("/api/edit", upload.single("image"), async (req, res) => {
  try {
    const apiKey = process.env.VENICE_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "VENICE_API_KEY missing on server" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Image is required" });
    }

    const presetKey = String(req.body.preset || "lobster_dock");
    const teamName = String(req.body.teamName || "");
    const customPrompt = String(req.body.customPrompt || "");
    const requestedRatio = String(req.body.aspectRatio || "auto");
    const requestedModel = String(req.body.modelId || DEFAULT_MODEL);
    const modelId = MODELS[requestedModel] ? requestedModel : DEFAULT_MODEL;
    const aspectRatio = getSafeAspectRatio(requestedRatio, modelId);

    const prompt = buildPrompt({ presetKey, teamName, customPrompt });

    const payload = {
      image: req.file.buffer.toString("base64"),
      prompt,
      modelId,
      aspect_ratio: aspectRatio,
    };

    const veniceResp = await fetch("https://api.venice.ai/api/v1/image/edit", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!veniceResp.ok) {
      const text = await veniceResp.text();
      return res.status(veniceResp.status).json({
        error: "Venice edit request failed",
        details: text.slice(0, 500),
      });
    }

    const arrBuf = await veniceResp.arrayBuffer();
    const base64 = Buffer.from(arrBuf).toString("base64");

    return res.json({
      imageBase64: `data:image/png;base64,${base64}`,
      presetUsed: presetKey,
    });
  } catch (err) {
    return res.status(500).json({
      error: "Unexpected server error",
      details: err instanceof Error ? err.message : "unknown",
    });
  }
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "views/index.html"));
});

app.listen(port, "0.0.0.0", () => {
  console.log(`🦞 MEI Photo Booth listening on :${port}`);
});
