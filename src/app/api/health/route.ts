import { ALL_MODELS, VIDEO_MODELS, IMAGE_MODELS, AUDIO_MODELS } from "@/lib/models";
export function GET() {
  return Response.json({ ok: true, app: "Leo SI Studio", version: "12.0.0", models: ALL_MODELS.length, video: VIDEO_MODELS.length, image: IMAGE_MODELS.length, audio: AUDIO_MODELS.length });
}
