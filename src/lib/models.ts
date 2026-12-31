export type Model = { name: string; kind: "video" | "image" | "audio"; bestFor: string; length?: string; sound?: string; creditsPerSec?: number; site?: string; freeNote?: string };

export const VIDEO_MODELS: Model[] = [
  { name: "VidoGrid — Veo 3.1 Lite (ফ্রি)", kind: "video", bestFor: "Dialogue clip ফ্রিতে — Mark-এর টেস্টে জিতেছে, Veo 3.1 Lite, native sound", length: "8s · 720p · 9:16", sound: "Native", creditsPerSec: 0, site: "https://vidogrid.ai", freeNote: "দিনে ৫টা ফ্রি ভিডিও · 8s · 720p · 9:16 · 0 credit" },
  { name: "Seedance 2.5", kind: "video", bestFor: "Multi-shot scenes, long takes, characters that hold (default)", length: "4–30s", sound: "Optional", creditsPerSec: 28 },
  { name: "Seedance 2.0", kind: "video", bestFor: "High quality, 4K", length: "4–15s", sound: "Optional", creditsPerSec: 19 },
  { name: "Seedance 2.0 Fast", kind: "video", bestFor: "Quick drafts", length: "4–15s", sound: "Optional", creditsPerSec: 15 },
  { name: "Seedance 2.0 Mini", kind: "video", bestFor: "Low-cost previews/tests", length: "4–15s", sound: "Optional", creditsPerSec: 10 },
  { name: "Kling 4", kind: "video", bestFor: "Dialogue + native sound, first/last frame", length: "3–30s", sound: "Native", creditsPerSec: 19 },
  { name: "Wan 3.0", kind: "video", bestFor: "Edit / extend existing clip", length: "2–30s", sound: "Optional", creditsPerSec: 14 },
  { name: "Wan 3.0 Prime", kind: "video", bestFor: "Higher-quality Wan", length: "2–30s", sound: "Optional", creditsPerSec: 20 },
  { name: "Gemini Omni 1.1 Flash", kind: "video", bestFor: "Change clip in plain words, relight/restyle, 4K", length: "3–15s", sound: "Native", creditsPerSec: 12 },
  { name: "MiniMax H3", kind: "video", bestFor: "Native stereo sound, audio-guided", length: "5–15s", sound: "Native", creditsPerSec: 10 },
  { name: "MiniMax H3 Max", kind: "video", bestFor: "Faster MiniMax, native sound", length: "5–15s", sound: "Native", creditsPerSec: 10 },
  { name: "Happy Horse 1.1", kind: "video", bestFor: "Stylised animation, several characters", length: "3–15s", sound: "Native", creditsPerSec: 20 },
  { name: "Grok Imagine Video 1.5", kind: "video", bestFor: "Text / first-frame video, 7 shapes", length: "1–15s", sound: "Optional", creditsPerSec: 17 },
  { name: "FLUX 3 Max", kind: "video", bestFor: "Text or first/last frame video", length: "5–20s", sound: "Optional", creditsPerSec: 21 },
];

export const IMAGE_MODELS: Model[] = [
  { name: "GPT Image 2.5 Sunburst", kind: "image", bestFor: "Fine detail, legible text, precise edits (default)" },
  { name: "GPT Image 2.5 Flare", kind: "image", bestFor: "Fast everyday images" },
  { name: "GPT Image 2.6 Sunburst", kind: "image", bestFor: "Newest GPT Image, detail + edits" },
  { name: "GPT Image 2.6 Flare", kind: "image", bestFor: "Faster GPT Image 2.6" },
  { name: "Nano Banana Pro", kind: "image", bestFor: "Keep faces/products same across scenes" },
  { name: "Nano Banana 2.1", kind: "image", bestFor: "Everyday images, many references" },
  { name: "Nano Banana 2 Lite", kind: "image", bestFor: "Fast drafts" },
  { name: "Seedream 5.0 Pro", kind: "image", bestFor: "Top fidelity, up to 10 references" },
  { name: "Seedream 5.0 Flash", kind: "image", bestFor: "High-volume drafts" },
  { name: "Seedream 5 Lite", kind: "image", bestFor: "Quick drafts/iterations" },
  { name: "Grok Imagine Image 2.0", kind: "image", bestFor: "Images/edits from up to 3 inputs" },
];

export const AUDIO_MODELS: Model[] = [
  { name: "ElevenLabs", kind: "audio", bestFor: "Per-character voice, dialogue, dubbing" },
  { name: "Seed Audio", kind: "audio", bestFor: "Voice + sound effects" },
  { name: "Lyria", kind: "audio", bestFor: "Background music / score" },
];

export const ALL_MODELS = [...VIDEO_MODELS, ...IMAGE_MODELS, ...AUDIO_MODELS];

/** Model router: pick model by shot need, like Frameo/Manto Pro mode. */
export function routeModel(need: string): Model {
  const n = need.toLowerCase();
  if (n.includes("vidogrid") || n.includes("free")) return VIDEO_MODELS[0]; // VidoGrid Veo 3.1 Lite free
  if (n.includes("dialogue") || n.includes("sound") || n.includes("lip")) return VIDEO_MODELS[5]; // Kling 4
  if (n.includes("edit") || n.includes("extend")) return VIDEO_MODELS[6]; // Wan 3.0
  if (n.includes("draft") || n.includes("test") || n.includes("preview")) return VIDEO_MODELS[4]; // Mini
  if (n.includes("animation") || n.includes("cartoon")) return VIDEO_MODELS[11]; // Happy Horse
  if (n.includes("4k")) return VIDEO_MODELS[2];
  return VIDEO_MODELS[1]; // Seedance 2.5 default
}
