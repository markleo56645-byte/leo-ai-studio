# Leo AI Studio

AI Film & Short Drama Production System by Byte Dynamics — built **outside Muse** as its own Next.js website (like PremKotha website), for making Chinese/Korean-style short dramas.

## Run
```bash
npm install
npm run build
npm start
```
Dev: `npm run dev` → http://localhost:3000

## Deploy (Render)
`render.yaml` included. Push to GitHub, create Render Web Service from repo, free plan. No secrets needed for v1.

## What's inside (v1)
- **গল্প/স্ক্রিপ্ট** — series title, story, episode script; hook/cliffhanger rules
- **Character Bible** — per-character look/wardrobe/voice/language lock (add/edit/delete)
- **Shot List** — episode, scene, action/walking, dialogue, camera, seconds, model, status
- **Prompt Manager** — ready English video prompt per shot (copy button), character lock baked in
- **Model Router** — 13 video models (Seedance 2.5/2.0/Fast/Mini, Kling 4, Wan 3.0/Prime, Gemini Omni 1.1 Flash, MiniMax H3/H3 Max, Happy Horse 1.1, Grok Imagine Video 1.5, FLUX 3 Max), 11 image models (GPT Image 2.5/2.6 Sunburst/Flare, Nano Banana Pro/2.1/2 Lite, Seedream 5.0 Pro/Flash, Seedream 5 Lite, Grok Imagine Image 2.0), voice/music (ElevenLabs, Seed Audio, Lyria); auto route suggestion per shot + credit estimate
- **Timeline/Edit** — clips in order, reorder, total duration, editing continuity rules
- **Voice/Dubbing/Subtitle** — per-character voices, Chinese-first → Bengali lip-sync dubbing plan, subtitle lines with timing
- Project saves in browser (localStorage) + JSON export. `/api/health` endpoint.

## Honest limits (v1)
This is the production **agent/studio** (like Frameo/Manto): it plans, locks characters, writes prompts, routes models, edits timeline. It does not itself generate video — generation runs on the external models above. v1 has no API keys wired, so prompts are copied into the model (e.g. Google Flow/Kling/Dreamina); wiring paid/free APIs is the next step when Mark approves accounts/keys. Model names/prices must be re-verified before paying any provider.
