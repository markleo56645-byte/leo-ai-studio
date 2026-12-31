import { ALL_MODELS } from "@/lib/models";
export function GET() {
  return Response.json({ ok: true, app: "Leo AI Studio", version: "6.0.0", models: ALL_MODELS.length, video: 13, image: 11, audio: 3 });
}
