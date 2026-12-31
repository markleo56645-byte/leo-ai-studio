# Leo SI Studio v12

AI Film & Short Drama Production System by Byte Dynamics — built **outside Muse** as its
own Next.js website, for Chinese/Korean-style short dramas. Live: https://leo-ai-studio.onrender.com

v12 adds, from checking their main website (manto.ai), the 3 strengths as Bengali instructions: (1) plan approve first - cast/style/shot plan approved by Mark before any credit is spent; (2) production memory / show bible - character, location, wardrobe and prop saved once and reused identical across every episode; (3) final checks - every clip checked for face, wardrobe, light and movement, redo only the faulty clip. Plus the 4-step order: story -> plan approve -> make + check -> timeline edit/export. The 7 commands, 16 conditions, gates, VidoGrid routing, mobile layout and saved-project key are unchanged. v11 puts the Frameo method commands into the Bengali নির্দেশ section (Mark
2026-12-31, after deep Frameo/Manto research): (1) shot list in seconds first
(hook 0-3s, happy only 2-3s then shock, dialogue 3-8 words, reaction 1s,
cliffhanger cut before the answer); (2) character sheet (face/profile/full
body/back + expression) and location 3 angles via Google Flow; (3) storyboard
image for every shot approved by Mark before any video; (4) prompt formula:
fixed character block + one action + shot size/lens + one camera move + light
direction + KEEP line, change only one thing at a time on redo; (5) never keep
the whole 8s clip - edit-cut into 2-3s pieces, hard cuts only, tight dialogue
gaps, music stops before the big line; (6) reserve 1 of the 5 free VidoGrid
videos/day for redo; (7) slot-fit Bengali/Hindi dub measured to the original
line timing, with emotion and subtitles. The 16 conditions, gates, VidoGrid
routing, mobile layout and saved-project key are unchanged. v10 renamed the studio to Leo SI Studio (SI = Super Intelligence, Mark 2026-12-31) everywhere visible and adds a clear Bengali "নির্দেশ / How it works" section on the homepage: the 6-step workflow (ChatGPT story/dialogue/master prompt → LEO check/fix; Google Flow separate character + scene images; 16-condition check; VidoGrid video 5 free/day 8s 720p 9:16; join clips, Chinese first then Bengali dub, both saved; sample first, full series only after Mark approves) and the full list of all 16 conditions in simple Bengali, linked from the header (📋 নির্দেশ). v9 added VidoGrid (https://vidogrid.ai) as the free dialogue generator Mark's test picked: Veo 3.1 Lite free, 5 free videos/day, 8s · 720p · 9:16 · 0 credits, with a Model Routing card/link, a "Dialogue — VidoGrid ফ্রি" auto-route need, and credit-planner free accounting (used/remaining today, QC blocks over-assigning past 5/day and warns on VidoGrid shots over 8s). Infinall was not added (maintenance/paid in the test). v8 enforces Mark's 10 quality gates plus 6 added gates (after the 10-condition test
clip still was not exactly right) for real, not just as text: story continuity +
cliffhanger + LEO-check gate (ChatGPT writes story/dialogue/master prompt, LEO
checks/fixes before any generate), character lock, one-action-per-clip prompt checks,
first-frame approve gate (video prompt copy/view stays locked until approved),
movement/walking lock, short dialogue + per-character voice + lip-sync routing,
location/light/wardrobe continuity with transition shots, edit/music/sound checklist,
QC dashboard with per-gate status and redo-only-the-faulty-shot, and a credit planner
(accounts, per-shot cost, shortfall warning before starting). The 6 added gates
(11–16): everyone fully in frame from the start (never cut at the edge), clear 3/4
face angle + visible expression change, natural hands/body (never stiff), camera
push-in to an emotional close-up, dialogue at the right moment with the other
person's reaction after it, and a hook/cliffhanger ending. Each shot has editable
framing/face-angle/expression/body/reaction/end-beat fields; the prompt builder
auto-adds these locks to first-frame and video prompts, and QC warns/blocks when
they are missing or wrong. Mobile overflow stays fixed (verified 360px, no
horizontal scroll, all 6 tabs). Saved projects keep the v5 localStorage key; old
projects are migrated with defaults for new v7/v8 fields.

v5 was a from-scratch rebuild following the Frameo/Manto method. Mark rejected v4's video
quality (walking/collision looked wrong), so v5 rebuilds the whole workflow around
production discipline instead of a single prompt.

## Workflow (Manto-style, 6 tabs)
1. **Brief** — story in plain words, format, language (Chinese first → Bengali dub),
   aspect, hook (first 5s), look/style memory, story notes. One click breaks the brief
   into a storyboard (memory is kept).
2. **Production Memory** — character reference sheets (full-body + face close-up + back
   view, wardrobe, signature prop, voice, reference image, lock toggle) and location
   memory (description + light direction, lock). Seeded locations include mother's
   separate room and heroine's separate room.
3. **Storyboard + First Frame** — one action per shot; only the characters ticked for a
   shot enter its prompt; camera preset directed separately from the body; movement/
   walking lock, continuity lock, sound, seconds, cliffhanger flag, plus v8 fields:
   framing, face angle, expression change, natural hands/body, reaction after
   dialogue, hook/cliffhanger end beat. **First frame must
   be approved before video** (copy first-frame prompt → generate still → approve/redo).
   Then copy the video prompt (character/location/continuity/movement/collision locks +
   negative list), mark generated, **approve shot or redo only that shot** (take counter).
4. **Model Routing** — VidoGrid free card (vidogrid.ai, Veo 3.1 Lite, 5/day, 8s/720p/9:16, 0 credits); auto route per shot need (dialogue-free→VidoGrid, dialogue→Kling 4, motion→Seedance 2.5,
   draft→Seedance Mini, edit→Wan 3.0, 4K→Seedance 2.0, animation→Happy Horse) with
   manual override and credit estimate. 14 video + 11 image + 3 audio models listed.
5. **QC / Final Checks** — auto score: missing brief/hook/dialogue locks, first frame not
   approved, walking without slow/natural note, sudden/jump/collision without approach,
   needless running, mother+daughter same room, sudden location jump without transition,
   shot >10s, missing cliffhanger, reference/voice missing, locks off, plus gates
   11–16: edge-cut framing, side-profile-only face, missing expression change,
   stiff/missing hands-body direction, dialogue/emotion shot without push-in
   close-up, dialogue without a following reaction, missing hook/cliffhanger end.
6. **Timeline & Export** — clips in order with status, total seconds/credits, copy all
   prompts, JSON export/import. Project auto-saves in localStorage (`leo-ai-studio-v5`).

Seeded with Mark's test scene (Shanghai hotel lobby, old photograph, 4 shots) so it can
be tested immediately.

## Run / deploy
```bash
npm install && npm run build && npm start
```
Render: `render.yaml` included (free Node web service, auto-deploy on commit).
`/api/health` → `{ ok, version: "12.0.0", models: 28, video: 14, image: 11, audio: 3 }`.

## Honest limits
Like Frameo/Manto, Leo SI Studio is the production **agent layer**: it plans, remembers,
writes prompts, routes models and QCs. It does not itself generate video — external
models (VidoGrid/Seedance/Kling/Wan/Google Flow…) do. VidoGrid free limits can change — check the site before generating. No API keys are wired yet, so prompts are
copied into the model; wiring APIs needs Mark's approval for accounts/keys/money.
Model names/prices must be re-verified before paying any provider.
