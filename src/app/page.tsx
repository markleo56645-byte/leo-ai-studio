"use client";
/* Leo AI Studio v7 — Mark's 10 quality gates enforced (story/character/prompt/first-frame/movement/dialogue/location/edit/QC/credit), mobile overflow fixed, rebuilt from scratch following the Frameo/Manto method:
   Brief → Production Memory → Storyboard → First Frame approve → Model Routing
   → Generate (external model) → Shot approve/redo → QC / Final Checks.
   Honest limit: like Frameo/Manto, this studio is the production agent layer.
   It does not itself generate video; generation runs on external models
   (Seedance/Kling/Wan/Google Flow…) until API keys are wired with Mark's approval. */
import { useEffect, useMemo, useState } from "react";
import { VIDEO_MODELS, IMAGE_MODELS, AUDIO_MODELS, routeModel } from "@/lib/models";

/* ---------------- types ---------------- */
type Char = { id: string; name: string; role: string; sheet: string; wardrobe: string; prop: string; voice: string; ref: string; locked: boolean };
type Loc = { id: string; name: string; desc: string; light: string; locked: boolean };
type FirstFrame = "none" | "pending" | "approved" | "rejected";
type ShotStatus = "draft" | "ready" | "generated" | "approved" | "redo";
type Shot = {
  id: string; title: string; action: string; dialogueCN: string; dialogueBN: string;
  chars: string[]; locId: string; camera: string; movement: string; continuity: string;
  sound: string; secs: number; need: string; modelOverride: string;
  firstFrame: FirstFrame; status: ShotStatus; take: number; cliff: boolean;
  transition: boolean; accountId: string;
};
type CreditAccount = { id: string; name: string; tool: string; credits: number };
type EditCheck = { joined: boolean; music: boolean; sound: boolean; subtitle: boolean; dubCN: boolean; dubBN: boolean; exported: boolean };
type Project = {
  title: string; format: string; lang: string; aspect: string; brief: string; hook: string;
  look: string; notes: string; chars: Char[]; locs: Loc[]; shots: Shot[];
  prevSummary: string; cliffhanger: string; chatgptStory: string; leoChecked: boolean;
  accounts: CreditAccount[]; edit: EditCheck;
};

const uid = () => Math.random().toString(36).slice(2, 9);
const KEY = "leo-ai-studio-v5";
const MOVEMENT_DEFAULT = "ধীরে স্বাভাবিক হাঁটা, দূর থেকে কাছে আসা পুরোটা একটানা দেখানো, হঠাৎ সামনে আসা/লাফ/ছিটকে পড়া নয়";
const CAMERAS = ["Slow push-in (close-up)", "Tracking backward (সামনে থেকে হাঁটা follow)", "Side tracking (পাশ থেকে একই গতিতে)", "Static wide → push-in", "Over-shoulder", "Shot / reverse-shot", "Low-angle hero entry", "Handheld emotional close-up"];
const NEEDS = [
  { v: "auto", t: "Auto (agent বেছে নেবে)" }, { v: "dialogue lip sound", t: "Dialogue + native sound" },
  { v: "motion walking", t: "Walking / motion শক্ত" }, { v: "draft preview test", t: "Draft / সস্তা preview" },
  { v: "edit extend", t: "Edit / extend পুরনো clip" }, { v: "4k", t: "4K quality" },
  { v: "animation cartoon", t: "Animation / stylised" },
];

/* ---------------- seed project: photograph scene Mark gave ---------------- */
const SEED: Project = {
  title: "পুরনো ছবির রহস্য (test scene)",
  format: "Micro-drama / vertical series",
  lang: "Chinese first → Bengali dub (দুই version-ই save)",
  aspect: "9:16 vertical",
  brief: "বৃষ্টির রাতে সাংহাইয়ের বিলাসবহুল হোটেল লবিতে এক তরুণী ভুল করে এক বিলিয়নেয়ারের সঙ্গে ধাক্কা খায়, তার হাত থেকে পুরনো ছবি পড়ে যায়। বিলিয়নেয়ার ছবিটা তুলে চমকে ওঠে। মেয়েটা কাঁদতে কাঁদতে বলে, ছবির মানুষটা তারই মা।",
  hook: "প্রথম ৫ সেকেন্ডেই ধাক্কা + ছবি পড়া + চমক — দর্শক আটকে যাবে।",
  look: "Premium Chinese short-drama: East Asian faces সবার (background-সহ), cinematic warm light, luxury set, emotional close-up, fast cut, no cartoon/plastic look.",
  prevSummary: "আগের episode নেই — এটা test scene, শুরুটা normal মুহূর্ত থেকে।",
  cliffhanger: "ছবির মানুষটা Gu Chen-এর মা — কিন্তু Lin Xia কীভাবে জানে, উত্তর ছাড়াই cut।",
  chatgptStory: "", leoChecked: true,
  accounts: [{ id: "a1", name: "Google Flow — মূল account", tool: "Google Flow (8s = 10 credits)", credits: 0 }],
  edit: { joined: false, music: false, sound: false, subtitle: false, dubCN: false, dubBN: false, exported: false },
  notes: "Happy/normal মুহূর্ত আগে, তারপর shock. প্রতি episode শেষে cliffhanger. মা-মেয়ে একই ঘরে নয় — আলাদা রুম. Original story, কোনো নির্দিষ্ট drama copy নয়.",
  chars: [
    { id: "c1", name: "Gu Chen (CEO)", role: "নায়ক — young Chinese billionaire", sheet: "Handsome young Chinese man, sharp jaw, neat black hair, tall slim, calm still face, full-body + face close-up + back view reference sheet", wardrobe: "Elegant black suit, white shirt, no tie change", prop: "পুরনো ছবিটা (হাতে নিলে বাঁ হাতে)", voice: "Deep calm young male, Chinese → Bengali dub", ref: "gu-chen-sheet.webp (একটাই reference, সব shot-এ)", locked: true },
    { id: "c2", name: "Lin Xia", role: "নায়িকা — young Chinese woman", sheet: "Beautiful young Chinese woman, long dark hair, pale makeup, pink lips, tearful expressive eyes, full-body + face close-up + back view reference sheet", wardrobe: "Simple white dress, একই পোশাক পুরো scene-এ", prop: "পুরনো ছবি — শুরুতে তার হাতে", voice: "Young sweet bright female, Chinese → Bengali dub", ref: "lin-xia-sheet.webp (একটাই reference, সব shot-এ)", locked: true },
  ],
  locs: [
    { id: "l1", name: "Shanghai hotel lobby (বৃষ্টির রাত)", desc: "Luxurious glass hotel lobby, marble floor with rain reflections, warm golden light, blurred East Asian background guests", light: "Warm golden key light, জানালায় বৃষ্টির নীল আলো — দিক বদলাবে না", locked: true },
    { id: "l2", name: "ছোট ফ্ল্যাট — মায়ের আলাদা রুম", desc: "Small warm bedroom, মা একা এই রুমে", light: "Soft warm lamp", locked: true },
    { id: "l3", name: "ছোট ফ্ল্যাট — নায়িকার আলাদা রুম", desc: "Small bedroom, নায়িকা একা, সকালের রোদ জানালা দিয়ে", light: "Morning sunlight through window", locked: true },
    { id: "l4", name: "CEO অফিস", desc: "Glass skyscraper CEO office, big desk barrier, city view", light: "Cool daylight, desk lamp warm", locked: true },
  ],
  shots: [
    { id: "s1", title: "ধাক্কা + ছবি পড়া", action: "Lin Xia ধীরে স্বাভাবিক হেঁটে লবি দিয়ে আসে, Gu Chen উল্টো দিক থেকে ধীরে হেঁটে আসে — দুজনের হাঁটার পথ আগে দেখা যায়, তারপর হালকা কাঁধে ধাক্কা, পুরনো ছবিটা স্বাভাবিকভাবে মেঝেতে পড়ে", dialogueCN: "", dialogueBN: "(শব্দ: বৃষ্টি, নরম পায়ের আওয়াজ, ছবি পড়ার হালকা শব্দ)", chars: ["c1", "c2"], locId: "l1", camera: "Tracking backward (সামনে থেকে হাঁটা follow)", movement: MOVEMENT_DEFAULT, continuity: "একই লবি, একই আলো, পোশাক বদল নয়, হাঁটার দিক ঠিক থাকবে", sound: "Rain ambience + soft footsteps, light piano under", secs: 8, need: "motion walking", modelOverride: "", firstFrame: "none", status: "draft", take: 1, cliff: false, transition: false, accountId: "" },
    { id: "s2", title: "ছবি তুলে চমক", action: "Gu Chen আস্তে নিচু হয়ে ছবিটা তোলে, ছবির দিকে তাকিয়ে হঠাৎ থমকে যায়, মুখে shock", dialogueCN: "这张照片，你从哪里来的？", dialogueBN: "এই ছবিটা তুমি কোথা থেকে পেলে?", chars: ["c1", "c2"], locId: "l1", camera: "Slow push-in (close-up)", movement: "প্রায় স্থির দাঁড়ানো, শুধু হাত আর চোখের নড়াচড়া স্বাভাবিক", continuity: "ছবি এখন Gu Chen-এর বাঁ হাতে, একই আলো/পোশাক", sound: "Music থামে, তারপর low pulse sting", secs: 8, need: "dialogue lip sound", modelOverride: "", firstFrame: "none", status: "draft", take: 1, cliff: false, transition: false, accountId: "" },
    { id: "s3", title: "মেয়ের উত্তর", action: "Lin Xia চোখে পানি নিয়ে ধীরে ছবিটা তার হাত থেকে নেয়, Gu Chen এক পা কাছে আসে", dialogueCN: "因为……照片里的人，是你的母亲。", dialogueBN: "কারণ… ছবির মানুষটা তোমার মা।", chars: ["c1", "c2"], locId: "l1", camera: "Shot / reverse-shot", movement: MOVEMENT_DEFAULT, continuity: "ছবি আবার Lin Xia-র হাতে, চোখের পানি একইভাবে থাকবে", sound: "Soft strings, dialogue পরিষ্কার, music dialogue-এর নিচে হালকা", secs: 8, need: "dialogue lip sound", modelOverride: "", firstFrame: "none", status: "draft", take: 1, cliff: false, transition: false, accountId: "" },
    { id: "s4", title: "Cliffhanger close-up", action: "Gu Chen shock-এ জমে যায়, dramatic close-up, উত্তর দেওয়ার আগেই cut", dialogueCN: "", dialogueBN: "(নীরবতা, তারপর suspense music ওঠে)", chars: ["c1"], locId: "l1", camera: "Slow push-in (close-up)", movement: "স্থির, শুধু চোখ/ঠোঁটের হালকা কাঁপুনি", continuity: "একই মুখ/আলো/পোশাক, আগের shot-এর শেষ frame থেকে শুরু", sound: "Suspense swell, hard cut", secs: 5, need: "dialogue lip sound", modelOverride: "", firstFrame: "none", status: "draft", take: 1, cliff: true, transition: false, accountId: "" },
  ],
};

/* Old saved projects (v5/v6 localStorage) must not break: fill new v7 fields. */
function normalize(raw: any): Project {
  const base: Project = { ...SEED, ...(raw || {}) };
  base.chars = (base.chars || []).map((c: any) => ({ sheet: "", wardrobe: "", prop: "", voice: "", ref: "", locked: true, ...c }));
  base.locs = (base.locs || []).map((l: any) => ({ desc: "", light: "", locked: true, ...l }));
  base.shots = (base.shots || []).map((x: any) => ({ transition: false, accountId: "", dialogueCN: "", dialogueBN: "", movement: MOVEMENT_DEFAULT, continuity: "", sound: "", need: "auto", modelOverride: "", firstFrame: "none", status: "draft", take: 1, cliff: false, ...x }));
  base.accounts = Array.isArray(base.accounts) ? base.accounts : SEED.accounts;
  base.edit = { ...SEED.edit, ...(base.edit || {}) };
  base.prevSummary = base.prevSummary || ""; base.cliffhanger = base.cliffhanger || "";
  base.chatgptStory = base.chatgptStory || ""; base.leoChecked = !!base.leoChecked;
  return base;
}
const shotCost = (s: Shot) => s.secs * (modelFor(s).creditsPerSec || 0);

/* ---------------- prompt builders ---------------- */
function modelFor(s: Shot) {
  if (s.modelOverride) return VIDEO_MODELS.find((m) => m.name === s.modelOverride) || routeModel(s.need);
  return routeModel(s.need);
}
function shotChars(p: Project, s: Shot) { return p.chars.filter((c) => s.chars.includes(c.id)); }
function shotLoc(p: Project, s: Shot) { return p.locs.find((l) => l.id === s.locId); }

function firstFramePrompt(p: Project, s: Shot) {
  const cs = shotChars(p, s), loc = shotLoc(p, s);
  return [
    `FIRST FRAME (still image, approve before any video) — ${p.aspect}, photorealistic Chinese short-drama still.`,
    `Location: ${loc ? `${loc.name} — ${loc.desc}. Light: ${loc.light}` : "—"}`,
    ...cs.map((c) => `Character ${c.name} (${c.role}): ${c.sheet}. Wardrobe: ${c.wardrobe}. Signature prop: ${c.prop}. Use reference: ${c.ref}`),
    `Opening moment of the shot: ${s.action}`,
    `Framing: full body visible head-to-feet where walking starts, feet on the ground plane, natural stance. Camera: ${s.camera}.`,
    `Look: ${p.look}`,
    `Only these ${cs.length} character(s) in frame, East Asian faces for everyone including background. No extra characters, no text, no subtitles, no watermark.`,
  ].join("\n");
}

function videoPrompt(p: Project, s: Shot) {
  const cs = shotChars(p, s), loc = shotLoc(p, s), m = modelFor(s);
  return [
    `Ultra-realistic cinematic ${s.secs}-second vertical video (${p.aspect}), premium Chinese short drama. Model: ${m.name} (take ${s.take}).`,
    `START from the approved first frame; end frame must match the next shot's start (continuity).`,
    `LOCATION LOCK: ${loc ? `${loc.name} — ${loc.desc}. Light: ${loc.light}. Same room, same light direction for the whole shot.` : "—"}`,
    ...cs.map((c) => `CHARACTER LOCK ${c.name}: ${c.sheet}. Wardrobe (never changes): ${c.wardrobe}. Signature prop: ${c.prop}. Reference: ${c.ref}. Voice: ${c.voice}.`),
    `ACTION (one action only): ${s.action}`,
    s.dialogueCN ? `DIALOGUE (Chinese Mandarin, lip-sync, clear): "${s.dialogueCN}"  [Bengali dub meaning: ${s.dialogueBN}]` : `No spoken dialogue this shot. ${s.dialogueBN}`,
    `MOVEMENT / WALKING LOCK (most important): slow natural human walking at a calm normal pace, feet firmly contacting the ground with realistic weight shift, knees bending naturally, arms swinging gently opposite the legs, head/torso stable, hair and clothes moving only slightly. Show the full approach continuously in one unbroken shot — start at a visible distance, walk step by step closer, only then reach the other person. Never appear suddenly in front of anyone. Shot movement note: ${s.movement}`,
    `COLLISION LOCK: if there is a bump, both walking paths are visible first, approach is gradual, only a gentle natural shoulder bump, one small step back, balance regained naturally, objects fall with normal gravity. Nobody is thrown or falls unrealistically.`,
    `CAMERA (directed separately from the body): ${s.camera}. Smooth, matched to walking speed, no drift, no orbit unless written.`,
    `CONTINUITY LOCK: ${s.continuity}. Same face/hair/wardrobe/light as previous and next shot; walking direction and pace stay consistent.`,
    `SOUND: ${s.sound}. Light music only under dialogue where needed, dialogue always clear. Footstep sounds match steps.`,
    `LOOK: ${p.look}`,
    `NEGATIVE: no teleport, no sudden appearance, no jumping, no floating, no sliding feet, no fast-motion walking, no extra characters, no wardrobe change, no sudden location jump, no subtitles, no watermark, no logos, no distorted hands/objects.`,
  ].join("\n");
}

/* ---------------- QC: Mark's 10 quality gates ---------------- */
type Issue = { level: "err" | "warn"; gate: number; msg: string };
const GATE_TITLES = [
  "১ · গল্পের মিল + cliffhanger", "২ · চরিত্র lock (মুখ/চুল/পোশাক/কণ্ঠ)",
  "৩ · Prompt (এক clip, এক action)", "৪ · First frame approve gate",
  "৫ · হাঁটা/চলাচল lock", "৬ · সংলাপ + কণ্ঠ + lip-sync",
  "৭ · জায়গা/আলো/পোশাক + যাওয়া দেখানো", "৮ · Edit / music / sound",
  "৯ · QC + শুধু ভুল shot redo", "১০ · Credit পরিকল্পনা",
];
function qc(p: Project): Issue[] {
  const out: Issue[] = [];
  const add = (level: "err" | "warn", gate: number, msg: string) => out.push({ level, gate, msg });
  // Gate 1 story continuity
  if (!p.brief.trim()) add("err", 1, "Brief খালি — আগে গল্পের brief লেখো।");
  if (p.brief.trim().length > 0 && p.brief.trim().length < 60) add("warn", 1, "Brief খুব ছোট — কে, কোথায়, কী ঘটে, শেষে কী প্রশ্ন, সব লেখো।");
  if (!p.hook.trim()) add("warn", 1, "Hook লেখা নেই — প্রথম ৫ সেকেন্ডে shock/প্রশ্ন থাকতে হবে।");
  if (!p.prevSummary.trim()) add("warn", 1, "আগের episode-এর সার লেখা নেই — আগের-পরের মিল check করা যাবে না।");
  if (!p.cliffhanger.trim()) add("warn", 1, "Cliffhanger লেখা নেই — নতুন তথ্য + অমীমাংসিত প্রশ্নে cut করতে হবে।");
  if (!p.leoChecked) add("err", 1, "LEO check হয়নি — ChatGPT-র গল্প/prompt LEO check-fix না করে generate নয়।");
  if (/হঠাৎ (সব|সে|তারা)|কোনো কারণ ছাড়া|suddenly everything/i.test(p.brief)) add("warn", 1, "Brief-এ কারণ ছাড়া হঠাৎ ঘটনা মনে হচ্ছে — কারণটা আগে দেখাও।");
  // Gate 2 character lock
  if (p.chars.length === 0) add("err", 2, "কোনো চরিত্র নেই — Production Memory-তে চরিত্র lock করো।");
  p.chars.forEach((c) => {
    if (!c.sheet.trim()) add("err", 2, `চরিত্র ${c.name}: মুখ/চুলের বর্ণনা (reference sheet) নেই।`);
    if (!c.wardrobe.trim()) add("err", 2, `চরিত্র ${c.name}: পোশাক lock করা নেই।`);
    if (!c.ref.trim()) add("warn", 2, `চরিত্র ${c.name}: reference ছবি নেই — মুখ বদলে যেতে পারে।`);
    if (!c.voice.trim()) add("warn", 2, `চরিত্র ${c.name}: কণ্ঠ ঠিক করা নেই।`);
    if (!c.locked) add("err", 2, `চরিত্র ${c.name}: memory lock বন্ধ — lock চালু করো।`);
  });
  // Gate 8 edit checklist (project level)
  const editLabels: [keyof EditCheck, string][] = [["joined", "clip জোড়া মসৃণ"], ["music", "দরকারি জায়গায় হালকা music"], ["sound", "দরকারি শব্দ (পা/বৃষ্টি/দরজা)"], ["subtitle", "subtitle check"], ["dubCN", "Chinese version save"], ["dubBN", "Bengali dub version save"], ["exported", "final export"]];
  const anyGenerated = p.shots.some((x) => x.status === "generated" || x.status === "approved");
  if (anyGenerated) editLabels.forEach(([k, t]) => { if (!p.edit[k]) add("warn", 8, `Edit check বাকি: ${t}।`); });
  // Gate 10 credit planner (project level)
  const totalCost = p.shots.reduce((a, x) => a + shotCost(x), 0);
  const totalAvail = p.accounts.reduce((a, x) => a + (Number(x.credits) || 0), 0);
  if (p.accounts.length === 0) add("err", 10, "Credit account যোগ করা নেই — কোন account/model-এ কত credit আগে লেখো।");
  else if (totalCost > totalAvail) add("err", 10, `Credit কম: দরকার ~${totalCost}, আছে ${totalAvail} — কাজ মাঝপথে আটকাবে। Account বদলাও বা shot কমাও।`);
  p.accounts.forEach((a) => {
    const assigned = p.shots.filter((x) => x.accountId === a.id).reduce((t, x) => t + shotCost(x), 0);
    if (assigned > (Number(a.credits) || 0)) add("err", 10, `Account "${a.name}": বরাদ্দ ~${assigned} credits, আছে ${a.credits} — এই account-এ আটকাবে।`);
  });
  if (p.shots.some((x) => !x.accountId)) add("warn", 10, "কিছু shot-এ account বাছাই করা নেই — কোন account থেকে credit কাটবে ঠিক করো।");

  p.shots.forEach((s, i) => {
    const n = `Shot ${i + 1} (${s.title})`;
    const loc = shotLoc(p, s);
    const cs = shotChars(p, s);
    // Gate 3 prompt
    if (!s.action.trim()) add("err", 3, `${n}: action লেখা নেই।`);
    if (s.action.trim().length > 0 && s.action.trim().length < 25) add("warn", 3, `${n}: action খুব ছোট — কে কোথায়, কী করে, পরিষ্কার লেখো।`);
    const multi = (s.action.match(/তারপর|এরপর|and then|then he|then she/gi) || []).length;
    if (multi >= 2) add("warn", 3, `${n}: এক clip-এ অনেক কাজ মনে হচ্ছে — এক clip, এক action, বাকিটা পরের shot-এ।`);
    if (s.chars.length === 0) add("err", 3, `${n}: কোনো চরিত্র বাছাই করা নেই — extra/ভুল মানুষ আসতে পারে।`);
    if (!s.camera.trim()) add("err", 3, `${n}: camera নির্দেশ নেই।`);
    if (s.secs > 10) add("warn", 3, `${n}: ${s.secs}s — ১০ সেকেন্ডের বেশি, ছোট shot-এ ভাগ করো (Flow 8s)।`);
    if (s.secs < 3) add("warn", 3, `${n}: ${s.secs}s খুব ছোট — action বোঝা যাবে না।`);
    // Gate 4 first frame
    if (s.firstFrame !== "approved") add("err", 4, `${n}: first frame approve হয়নি — video prompt আটকানো আছে, আগে প্রথম ছবি approve করো।`);
    if ((s.status === "generated" || s.status === "approved") && s.firstFrame !== "approved")
      add("err", 4, `${n}: first frame approve ছাড়াই video/approve — নিয়ম ভাঙা হয়েছে।`);
    // Gate 5 movement
    const walk = /হাঁট|walk|আসে|যায়|approach|ঢোকে|বের/i.test(s.action + s.movement);
    if (!s.movement.trim()) add("err", 5, `${n}: movement lock লেখা নেই।`);
    else if (walk && !/ধীরে|স্বাভাবিক|slow|natural/i.test(s.movement)) add("warn", 5, `${n}: হাঁটা আছে কিন্তু movement-এ "ধীরে স্বাভাবিক" লেখা নেই।`);
    if (/হঠাৎ এসে|লাফ|ছিটকে|উড়ে|suddenly appears|jump|teleport/i.test(s.action)) add("err", 5, `${n}: action-এ হঠাৎ/লাফ/ছিটকে আছে — কাছে আসা পুরোটা দেখাতে হবে।`);
    if (/ধাক্কা|bump|collision/i.test(s.action) && !/পথ|কাছে|approach|দেখা যায়/i.test(s.action)) add("warn", 5, `${n}: ধাক্কা আছে কিন্তু আগে দুজনের কাছে-আসা দেখানো লেখা নেই।`);
    if (/দৌড়|run/i.test(s.action) && !/কারণ|ভয়|তাড়া|emergency/i.test(s.action)) add("warn", 5, `${n}: অকারণ দৌড় — ধীরে স্বাভাবিক হাঁটা রাখো।`);
    // Gate 6 dialogue/voice
    if (s.dialogueCN.trim().length > 34) add("warn", 6, `${n}: সংলাপ লম্বা (${s.dialogueCN.trim().length} অক্ষর) — ${s.secs}s-এ lip-sync মিলবে না, ছোট করো।`);
    if (s.dialogueCN.trim() && !s.dialogueBN.trim()) add("warn", 6, `${n}: Chinese সংলাপ আছে, Bengali meaning/dub line নেই।`);
    if (s.dialogueCN.trim() && !/dialogue|lip|sound/i.test(s.need) && !s.modelOverride) add("warn", 6, `${n}: সংলাপ আছে কিন্তু model need dialogue/lip-sync নয় — কণ্ঠ মিলবে না।`);
    cs.forEach((c) => { if (s.dialogueCN.trim() && !c.voice.trim()) add("warn", 6, `${n}: ${c.name}-এর কণ্ঠ ঠিক করা নেই।`); });
    // Gate 7 location/light/wardrobe/transition
    if (!loc) add("err", 7, `${n}: location lock নেই।`);
    if (loc && !loc.locked) add("err", 7, `${n}: location "${loc.name}" lock বন্ধ।`);
    if (loc && !loc.light.trim()) add("warn", 7, `${n}: "${loc.name}"-এর আলোর দিক লেখা নেই।`);
    if (!s.continuity.trim()) add("warn", 7, `${n}: continuity lock লেখা নেই (আলো/ঘর/পোশাক)।`);
    cs.forEach((c) => { if (!c.wardrobe.trim()) add("warn", 7, `${n}: ${c.name}-এর পোশাক lock নেই — পোশাক বদলে যেতে পারে।`); });
    if (loc && /মা/.test(loc.name) && s.chars.length > 1 && cs.some((c) => /নায়িকা|মেয়ে/.test(c.role)))
      add("err", 7, `${n}: মা আর মেয়ে একই ঘরে — মায়ের আলাদা রুম, মেয়ের আলাদা রুম।`);
    const prev = p.shots[i - 1];
    if (prev && prev.locId !== s.locId && !s.transition && !/বের|রাস্তা|পৌঁছ|হেঁটে|গাড়ি|transition|যাত্রা/i.test(s.action + s.title))
      add("err", 7, `${n}: হঠাৎ জায়গা বদল — যাওয়া দেখানো transition shot রাখো বা transition tick দাও, লাফ নয়।`);
    // Gate 8 sound per shot
    if (!s.sound.trim()) add("warn", 8, `${n}: sound/music লেখা নেই — দরকারি শব্দ বসাও।`);
    // Gate 9 redo state
    if (s.status === "redo") add("warn", 9, `${n}: redo বাকি (take ${s.take}) — শুধু এই shot আবার বানাও, পুরো ভিডিও নয়।`);
  });
  const last = p.shots[p.shots.length - 1];
  if (last && !last.cliff) add("warn", 1, "শেষ shot-এ cliffhanger tick নেই — নতুন তথ্য + অমীমাংসিত প্রশ্নে cut করো।");
  if (p.shots.length === 0) add("err", 3, "Storyboard খালি — brief থেকে shot ভাগ করো।");
  return out;
}
function gateStatus(p: Project, issues: Issue[]) {
  return GATE_TITLES.map((title, i) => {
    const mine = issues.filter((x) => x.gate === i + 1);
    const errs = mine.filter((x) => x.level === "err").length;
    return { n: i + 1, title, errs, warns: mine.length - errs, state: errs ? "🛑 আটকানো" : mine.length ? "⚠ check বাকি" : "✅ ঠিক" };
  });
}

/* ---------------- page ---------------- */
const TABS = ["1 · Brief", "2 · Production Memory", "3 · Storyboard + First Frame", "4 · Model Routing", "5 · QC / Final Checks", "6 · Timeline & Export"] as const;

export default function Page() {
  const [p, setP] = useState<Project>(SEED);
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS[2]);
  const [copied, setCopied] = useState("");
  const [heroBrief, setHeroBrief] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setP(normalize(JSON.parse(raw))); } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {} }, [p, loaded]);

  const issues = useMemo(() => qc(p), [p]);
  const totalSecs = p.shots.reduce((a, s) => a + (s.secs || 0), 0);
  const approved = p.shots.filter((s) => s.status === "approved").length;
  const ffApproved = p.shots.filter((s) => s.firstFrame === "approved").length;
  const credits = p.shots.reduce((a, s) => a + s.secs * (modelFor(s).creditsPerSec || 0), 0);
  const gates = gateStatus(p, issues);
  const totalAvail = p.accounts.reduce((a, x) => a + (Number(x.credits) || 0), 0);
  const qcScore = Math.max(0, 100 - issues.filter((i) => i.level === "err").length * 15 - issues.filter((i) => i.level === "warn").length * 5);

  const up = (patch: Partial<Project>) => setP((x) => ({ ...x, ...patch }));
  const upShot = (id: string, patch: Partial<Shot>) => setP((x) => ({ ...x, shots: x.shots.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
  const upChar = (id: string, patch: Partial<Char>) => setP((x) => ({ ...x, chars: x.chars.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const upLoc = (id: string, patch: Partial<Loc>) => setP((x) => ({ ...x, locs: x.locs.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));
  const copy = async (label: string, text: string) => {
    try { await navigator.clipboard.writeText(text); } catch {}
    setCopied(label); setTimeout(() => setCopied(""), 2000);
  };

  function breakdown() {
    const beats = p.brief.split(/[।.!?\n]+/).map((t) => t.trim()).filter((t) => t.length > 3);
    if (!beats.length) return;
    const shots: Shot[] = beats.map((b, i) => ({
      id: uid(), title: `Beat ${i + 1}`, action: b, dialogueCN: "", dialogueBN: "",
      chars: p.chars.map((c) => c.id), locId: p.locs[0]?.id || "", camera: CAMERAS[i % 3],
      movement: MOVEMENT_DEFAULT, continuity: "একই মুখ/পোশাক/আলো/ঘর, আগের shot-এর শেষ থেকে শুরু",
      sound: "Light music under dialogue, scene sounds where needed", secs: 8, need: "auto",
      modelOverride: "", firstFrame: "none", status: "draft", take: 1, cliff: i === beats.length - 1, transition: false, accountId: p.accounts[0]?.id || "",
    }));
    up({ shots }); setTab(TABS[2]);
  }
  function addShot() {
    up({ shots: [...p.shots, { id: uid(), title: "নতুন shot", action: "", dialogueCN: "", dialogueBN: "", chars: p.chars[0] ? [p.chars[0].id] : [], locId: p.locs[0]?.id || "", camera: CAMERAS[0], movement: MOVEMENT_DEFAULT, continuity: "একই মুখ/পোশাক/আলো/ঘর", sound: "", secs: 8, need: "auto", modelOverride: "", firstFrame: "none", status: "draft", take: 1, cliff: false, transition: false, accountId: "" }] });
  }
  function moveShot(id: string, dir: number) {
    const i = p.shots.findIndex((s) => s.id === id), j = i + dir;
    if (j < 0 || j >= p.shots.length) return;
    const shots = [...p.shots]; [shots[i], shots[j]] = [shots[j], shots[i]]; up({ shots });
  }
  function exportJSON() {
    const blob = new Blob([JSON.stringify(p, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "leo-ai-studio-v7-project.json"; a.click(); URL.revokeObjectURL(a.href);
  }
  function importJSON(f: File) {
    f.text().then((t) => { try { setP(normalize(JSON.parse(t))); } catch {} });
  }

  return (
    <div>
      <div className="announce">Leo AI Studio v7 · ১০টা quality gate · Brief → Memory → Storyboard → First Frame → QC</div>
      <header>
        <div><div className="logo">Leo <b>AI Studio</b></div><div className="sub">Byte Dynamics · AI film &amp; short-drama production agent</div></div>
        <div className="header-actions">
          <span className="badge">QC {qcScore}%</span><span className="badge">{approved}/{p.shots.length} shot approved</span>
          <a href="#studio"><button className="pill btn-primary">Studio খোলো</button></a>
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow">Production intelligence for your whole</div>
        <h1>series, <em>film</em> &amp; micro-drama</h1>
        <p>একটা model একা চরিত্র ভুলে যায়। Leo মনে রাখে — মুখ, পোশাক, জায়গা, আলো, কণ্ঠ — প্রতি shot-এ, প্রতি episode-এ।</p>
        <div className="promptbox">
          <textarea placeholder="What are we making today? গল্পটা এক-দুই লাইনে লেখো…" value={heroBrief} onChange={(e) => setHeroBrief(e.target.value)} />
          <div className="promptrow">
            <small>9:16 · Chinese first → Bengali dub · first frame approve করে তারপর video</small>
            <button className="pill btn-primary" onClick={() => { if (heroBrief.trim()) up({ brief: heroBrief.trim() }); setTab(TABS[0]); document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" }); }}>Create →</button>
          </div>
        </div>
      </section>

      <div className="filmstrip">
        {[["১ · Brief", "গল্প plain কথায়", "#2a2350"], ["২ · Memory", "মুখ/জায়গা/কণ্ঠ lock", "#123a3a"], ["৩ · Storyboard", "shot ভাগ, এক action/shot", "#4a2436"], ["৪ · First Frame", "আগে ছবি approve", "#3a3412"], ["৫ · Model Routing", "shot অনুযায়ী model", "#16324a"], ["৬ · Shot Approve", "খারাপ shot শুধু redo", "#2e4a16"], ["৭ · QC", "final check, তারপর export", "#4a2a12"]].map(([t, d, bg]) => (
          <div className="frame" key={t} style={{ background: `linear-gradient(160deg, ${bg}, #0d0f09)` }}>{t}<small>{d}</small></div>
        ))}
      </div>

      <nav className="studio-nav" id="studio">
        {TABS.map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
      </nav>

      <main>
        <p><span className="badge">{p.title}</span><span className="badge">{totalSecs}s মোট</span><span className="badge">First frame {ffApproved}/{p.shots.length}</span><span className="badge">আনুমানিক {credits} credits</span>{copied && <span className="badge">✓ Copied: {copied}</span>}</p>

        {tab === TABS[0] && (
          <div className="card">
            <h2>১ · Brief — গল্পটা plain কথায়</h2>
            <div className="row">
              <div><label>Title</label><input value={p.title} onChange={(e) => up({ title: e.target.value })} /></div>
              <div><label>Format</label><select value={p.format} onChange={(e) => up({ format: e.target.value })}><option>Micro-drama / vertical series</option><option>Short film</option><option>Series (long)</option><option>Ad / product</option></select></div>
              <div><label>Language</label><select value={p.lang} onChange={(e) => up({ lang: e.target.value })}><option>Chinese first → Bengali dub (দুই version-ই save)</option><option>Bengali first</option><option>Hindi</option></select></div>
              <div><label>Aspect</label><select value={p.aspect} onChange={(e) => up({ aspect: e.target.value })}><option>9:16 vertical</option><option>16:9</option><option>1:1</option></select></div>
            </div>
            <label>Story brief (কে, কোথায়, কী ঘটে, শেষে কী প্রশ্ন থাকে)</label>
            <textarea style={{ minHeight: 130 }} value={p.brief} onChange={(e) => up({ brief: e.target.value })} />
            <label>Hook — প্রথম ৫ সেকেন্ডে shock/প্রশ্ন</label>
            <input value={p.hook} onChange={(e) => up({ hook: e.target.value })} />
            <label>Look / style memory</label>
            <textarea value={p.look} onChange={(e) => up({ look: e.target.value })} />
            <label>Story memory notes (নিয়ম যা ভুললে চলবে না)</label>
            <textarea value={p.notes} onChange={(e) => up({ notes: e.target.value })} />
            <label>আগের episode-এর সার (আগের-পরের মিলের জন্য)</label>
            <textarea value={p.prevSummary} onChange={(e) => up({ prevSummary: e.target.value })} />
            <label>Cliffhanger — শেষে কোন প্রশ্নটা অমীমাংসিত থাকবে</label>
            <input value={p.cliffhanger} onChange={(e) => up({ cliffhanger: e.target.value })} />
            <div className="card" style={{ marginTop: 14 }}>
              <h3>কাজের নিয়ম: ChatGPT → LEO check → generate</h3>
              <p><small>ChatGPT গল্প, সংলাপ আর master prompt লিখবে। LEO সেটা check-fix করবে — গল্পের মিল, চরিত্র/পোশাক/জায়গা lock, এক clip-এ এক action, ছোট সংলাপ — তারপরই generate। গল্পে ভুল বা prompt ঠিক না থাকলে ভিডিও ভালো হবে না।</small></p>
              <label>ChatGPT-র গল্প / master prompt (এখানে paste করে রাখো)</label>
              <textarea value={p.chatgptStory} onChange={(e) => up({ chatgptStory: e.target.value, leoChecked: false })} placeholder="ChatGPT যা দিল এখানে বসাও…" />
              <label className="check-row" style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input type="checkbox" checked={p.leoChecked} onChange={(e) => up({ leoChecked: e.target.checked })} />
                LEO check-fix শেষ — গল্পের মিল, lock, এক action/clip, ছোট সংলাপ সব ঠিক
              </label>
              {!p.leoChecked && <p>🛑 LEO check বাকি — QC gate ১ আটকানো থাকবে।</p>}
            </div>
            <div className="row">
              <button className="pill btn-primary" onClick={breakdown}>Brief থেকে Storyboard বানাও →</button>
              <button className="pill btn-ghost" onClick={() => { setP(SEED); }}>Test scene আবার বসাও</button>
            </div>
            <p><small>Storyboard বানালে পুরনো shot বদলে যাবে, কিন্তু Production Memory (চরিত্র/জায়গা) থাকবে।</small></p>
          </div>
        )}

        {tab === TABS[1] && (
          <div>
            <h2>২ · Production Memory — একবার lock, সব shot-এ একই</h2>
            <h3>চরিত্র (reference sheet: full-body + face close-up + back view)</h3>
            <div className="grid">
              {p.chars.map((c) => (
                <div className="card" key={c.id}>
                  <div className="row"><input value={c.name} onChange={(e) => upChar(c.id, { name: e.target.value })} />
                    <button onClick={() => upChar(c.id, { locked: !c.locked })}>{c.locked ? "🔒 Locked" : "🔓 Lock করো"}</button></div>
                  <label>Role</label><input value={c.role} onChange={(e) => upChar(c.id, { role: e.target.value })} />
                  <label>Reference sheet (মুখ/চুল/গড়ন)</label><textarea value={c.sheet} onChange={(e) => upChar(c.id, { sheet: e.target.value })} />
                  <label>Wardrobe (বদলাবে না)</label><input value={c.wardrobe} onChange={(e) => upChar(c.id, { wardrobe: e.target.value })} />
                  <label>Signature prop</label><input value={c.prop} onChange={(e) => upChar(c.id, { prop: e.target.value })} />
                  <label>Voice</label><input value={c.voice} onChange={(e) => upChar(c.id, { voice: e.target.value })} />
                  <label>Reference ছবি</label><input value={c.ref} onChange={(e) => upChar(c.id, { ref: e.target.value })} />
                  <button onClick={() => up({ chars: p.chars.filter((x) => x.id !== c.id) })}>মুছে দাও</button>
                </div>
              ))}
            </div>
            <button className="pill btn-primary" onClick={() => up({ chars: [...p.chars, { id: uid(), name: "নতুন চরিত্র", role: "", sheet: "East Asian look, full-body + face close-up + back view", wardrobe: "", prop: "", voice: "", ref: "", locked: true }] })}>+ চরিত্র যোগ করো</button>
            <h3 style={{ marginTop: 28 }}>জায়গা (location memory)</h3>
            <div className="grid">
              {p.locs.map((l) => (
                <div className="card" key={l.id}>
                  <div className="row"><input value={l.name} onChange={(e) => upLoc(l.id, { name: e.target.value })} />
                    <button onClick={() => upLoc(l.id, { locked: !l.locked })}>{l.locked ? "🔒 Locked" : "🔓 Lock করো"}</button></div>
                  <label>বর্ণনা</label><textarea value={l.desc} onChange={(e) => upLoc(l.id, { desc: e.target.value })} />
                  <label>আলো (দিক বদলাবে না)</label><input value={l.light} onChange={(e) => upLoc(l.id, { light: e.target.value })} />
                  <button onClick={() => up({ locs: p.locs.filter((x) => x.id !== l.id) })}>মুছে দাও</button>
                </div>
              ))}
            </div>
            <button className="pill btn-primary" onClick={() => up({ locs: [...p.locs, { id: uid(), name: "নতুন জায়গা", desc: "", light: "", locked: true }] })}>+ জায়গা যোগ করো</button>
          </div>
        )}

        {tab === TABS[2] && (
          <div>
            <h2>৩ · Storyboard — প্রতি shot আলাদা, আগে first frame approve</h2>
            <p><small>নিয়ম: এক shot-এ একটাই action। প্রথম ছবি (first frame) approve না হলে video বানিও না। খারাপ হলে শুধু ওই shot redo — পুরো ভিডিও নয়।</small></p>
            {p.shots.map((s, i) => {
              const m = modelFor(s);
              return (
                <div className="card" key={s.id}>
                  <div className="row">
                    <strong style={{ flex: "none" }}>Shot {i + 1}</strong>
                    <input value={s.title} onChange={(e) => upShot(s.id, { title: e.target.value })} />
                    <span className="badge" style={{ flex: "none" }}>Take {s.take}</span>
                    <span className="badge" style={{ flex: "none" }}>{m.name} · ~{s.secs * (m.creditsPerSec || 0)} cr</span>
                    <button style={{ flex: "none" }} onClick={() => moveShot(s.id, -1)}>↑</button>
                    <button style={{ flex: "none" }} onClick={() => moveShot(s.id, 1)}>↓</button>
                    <button style={{ flex: "none" }} onClick={() => up({ shots: p.shots.filter((x) => x.id !== s.id) })}>মুছো</button>
                  </div>
                  <label>Action (একটাই কাজ, কাছে-আসা পুরোটা দেখিয়ে)</label>
                  <textarea value={s.action} onChange={(e) => upShot(s.id, { action: e.target.value })} />
                  <div className="row">
                    <div><label>Dialogue (Chinese Mandarin)</label><input value={s.dialogueCN} onChange={(e) => upShot(s.id, { dialogueCN: e.target.value })} /></div>
                    <div><label>Bengali meaning / dub line</label><input value={s.dialogueBN} onChange={(e) => upShot(s.id, { dialogueBN: e.target.value })} /></div>
                  </div>
                  <label>এই shot-এ কারা আছে (শুধু এরাই prompt-এ যাবে)</label>
                  <div className="row check-row">
                    {p.chars.map((c) => (
                      <label key={c.id} style={{ flex: "none" }}>
                        <input type="checkbox" style={{ width: "auto" }} checked={s.chars.includes(c.id)}
                          onChange={(e) => upShot(s.id, { chars: e.target.checked ? [...s.chars, c.id] : s.chars.filter((x) => x !== c.id) })} /> {c.name}
                      </label>
                    ))}
                  </div>
                  <div className="row">
                    <div><label>Location</label><select value={s.locId} onChange={(e) => upShot(s.id, { locId: e.target.value })}>{p.locs.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></div>
                    <div><label>Camera preset</label><select value={s.camera} onChange={(e) => upShot(s.id, { camera: e.target.value })}>{CAMERAS.map((c) => <option key={c}>{c}</option>)}</select></div>
                    <div><label>Seconds</label><input type="number" min={3} max={30} value={s.secs} onChange={(e) => upShot(s.id, { secs: Number(e.target.value) || 8 })} /></div>
                    <div><label>Cliffhanger?</label><select value={s.cliff ? "yes" : "no"} onChange={(e) => upShot(s.id, { cliff: e.target.value === "yes" })}><option value="no">না</option><option value="yes">হ্যাঁ — এখানে cut</option></select></div>
                  </div>
                  <label>Movement / হাঁটা lock</label><input value={s.movement} onChange={(e) => upShot(s.id, { movement: e.target.value })} />
                  <div className="row">
                    <div><label>Continuity lock</label><input value={s.continuity} onChange={(e) => upShot(s.id, { continuity: e.target.value })} /></div>
                    <div><label>Sound / music</label><input value={s.sound} onChange={(e) => upShot(s.id, { sound: e.target.value })} /></div>
                  </div>
                  <div className="row">
                    <div><label>Model need (routing)</label><select value={s.need} onChange={(e) => upShot(s.id, { need: e.target.value, modelOverride: "" })}>{NEEDS.map((n) => <option key={n.v} value={n.v}>{n.t}</option>)}</select></div>
                    <div><label>নিজে model বাছো (খালি = auto)</label><select value={s.modelOverride} onChange={(e) => upShot(s.id, { modelOverride: e.target.value })}><option value="">Auto → {routeModel(s.need).name}</option>{VIDEO_MODELS.map((mm) => <option key={mm.name}>{mm.name}</option>)}</select></div>
                  </div>
                  <div className="row">
                    <div><label>Credit account (কোথা থেকে কাটবে)</label>
                      <select value={s.accountId} onChange={(e) => upShot(s.id, { accountId: e.target.value })}>
                        <option value="">— বাছাই করা নেই —</option>
                        {p.accounts.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.credits} cr)</option>)}
                      </select></div>
                    <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input type="checkbox" checked={s.transition} onChange={(e) => upShot(s.id, { transition: e.target.checked })} />
                      এটা যাওয়া-দেখানো transition shot (বের হওয়া/রাস্তা/পৌঁছানো)
                    </label>
                  </div>
                  <hr style={{ borderColor: "rgba(255,255,255,.1)" }} />
                  <p><strong>First frame:</strong> {s.firstFrame === "approved" ? "✅ Approved — এখন video বানানো যাবে" : s.firstFrame === "pending" ? "🖼️ ছবি বানানো হয়েছে, check বাকি" : s.firstFrame === "rejected" ? "❌ Reject — নতুন first frame বানাও" : "⬜ এখনো বানানো হয়নি"}</p>
                  <div className="row">
                    <button onClick={() => copy(`Shot ${i + 1} first-frame prompt`, firstFramePrompt(p, s))}>📋 First-frame prompt copy</button>
                    <button onClick={() => upShot(s.id, { firstFrame: "pending" })}>ছবি বানালাম</button>
                    <button onClick={() => upShot(s.id, { firstFrame: "approved", status: s.status === "draft" ? "ready" : s.status })}>✓ First frame approve</button>
                    <button onClick={() => upShot(s.id, { firstFrame: "rejected" })}>↺ First frame redo</button>
                  </div>
                  <p style={{ marginTop: 14 }}><strong>Shot status:</strong> {s.status}{s.firstFrame !== "approved" && " — ⚠ first frame approve ছাড়া video prompt ব্যবহার করো না"}</p>
                  <div className="row">
                    <button className="btn-primary" disabled={s.firstFrame !== "approved" || !p.leoChecked} title={s.firstFrame !== "approved" ? "আগে first frame approve করো" : !p.leoChecked ? "আগে LEO check শেষ করো" : ""} onClick={() => copy(`Shot ${i + 1} video prompt`, videoPrompt(p, s))}>📋 Video prompt copy ({m.name}){s.firstFrame !== "approved" ? " 🔒 first frame বাকি" : !p.leoChecked ? " 🔒 LEO check বাকি" : ""}</button>
                    <button disabled={s.firstFrame !== "approved"} onClick={() => upShot(s.id, { status: "generated" })}>Video বানালাম</button>
                    <button disabled={s.status !== "generated"} title={s.status !== "generated" ? "আগে video বানাও, তারপর approve" : ""} onClick={() => upShot(s.id, { status: "approved" })}>✓ Approve shot</button>
                    <button onClick={() => upShot(s.id, { status: "redo", take: s.take + 1, firstFrame: "none" })}>↺ Redo এই shot-ই (take {s.take + 1})</button>
                  </div>
                  {s.firstFrame === "approved" ? <details><summary><small>Prompt দেখো</small></summary><pre>{videoPrompt(p, s)}</pre></details> : <p><small>🔒 Video prompt আটকানো — first frame approve হলেই খুলবে। First-frame prompt উপরে copy করা যাবে।</small></p>}
                </div>
              );
            })}
            <button className="pill btn-primary" onClick={addShot}>+ Shot যোগ করো</button>
          </div>
        )}

        {tab === TABS[3] && (
          <div>
            <h2>৪ · Model Routing — shot অনুযায়ী সেরা model</h2>
            <div className="card">
              <div className="table-wrap"><table><thead><tr><th>Shot</th><th>Need</th><th>Routed model</th><th>কেন</th><th>Credits</th></tr></thead>
                <tbody>{p.shots.map((s, i) => { const m = modelFor(s); return (
                  <tr key={s.id}><td>{i + 1}. {s.title}</td><td>{NEEDS.find((n) => n.v === s.need)?.t || s.need}</td><td><strong>{m.name}</strong>{s.modelOverride ? " (নিজে বাছা)" : " (auto)"}</td><td>{m.bestFor}</td><td>~{s.secs * (m.creditsPerSec || 0)}</td></tr>); })}
                </tbody></table></div>
              <p><small>মোট আনুমানিক {credits} credits · {totalSecs}s। Draft আগে সস্তা model-এ, approve হলে hero take ভালো model-এ। Google Flow দিয়ে বানালে 8s = 10 credits।</small></p>
            </div>
            <div className="card">
              <h3>১০ · Credit পরিকল্পনা — কাজ শুরুর আগেই হিসাব</h3>
              <p>মোট দরকার <strong>~{credits} credits</strong> · সব account মিলে আছে <strong>{totalAvail} credits</strong>
                {credits > totalAvail ? <> · <strong>🛑 {credits - totalAvail} credits কম — এভাবে শুরু করলে মাঝপথে আটকাবে।</strong></> : <> · ✅ credit যথেষ্ট।</>}</p>
              <p><small>হিসাব আনুমানিক (model অনুযায়ী clip-প্রতি খরচ)। Google Flow-তে 8s clip = 10 credits; account-এর আসল credit দেখে এখানে বসাও।</small></p>
              {p.accounts.map((a) => {
                const assigned = p.shots.filter((x) => x.accountId === a.id).reduce((t, x) => t + shotCost(x), 0);
                return (
                  <div className="row" key={a.id}>
                    <div><label>Account-এর নাম</label><input value={a.name} onChange={(e) => up({ accounts: p.accounts.map((x) => x.id === a.id ? { ...x, name: e.target.value } : x) })} /></div>
                    <div><label>Tool / model</label><input value={a.tool} onChange={(e) => up({ accounts: p.accounts.map((x) => x.id === a.id ? { ...x, tool: e.target.value } : x) })} /></div>
                    <div><label>আছে (credits)</label><input type="number" min={0} value={a.credits} onChange={(e) => up({ accounts: p.accounts.map((x) => x.id === a.id ? { ...x, credits: Number(e.target.value) || 0 } : x) })} /></div>
                    <div><label>বরাদ্দ / বাকি</label><p>~{assigned} / {a.credits - assigned} {assigned > a.credits ? "🛑 কম" : "✅"}</p></div>
                    <button style={{ flex: "none" }} onClick={() => up({ accounts: p.accounts.filter((x) => x.id !== a.id), shots: p.shots.map((x) => x.accountId === a.id ? { ...x, accountId: "" } : x) })}>মুছো</button>
                  </div>
                );
              })}
              <button className="pill btn-primary" onClick={() => up({ accounts: [...p.accounts, { id: uid(), name: "নতুন account", tool: "Google Flow", credits: 0 }] })}>+ Account যোগ করো</button>
            </div>
            <div className="grid3">
              <div className="card"><h3>Video models ({VIDEO_MODELS.length})</h3>{VIDEO_MODELS.map((m) => <p key={m.name}><strong>{m.name}</strong><br /><small>{m.bestFor} · {m.length}</small></p>)}</div>
              <div className="card"><h3>Image models ({IMAGE_MODELS.length}) — first frame/reference</h3>{IMAGE_MODELS.map((m) => <p key={m.name}><strong>{m.name}</strong><br /><small>{m.bestFor}</small></p>)}</div>
              <div className="card"><h3>Voice / Music ({AUDIO_MODELS.length})</h3>{AUDIO_MODELS.map((m) => <p key={m.name}><strong>{m.name}</strong><br /><small>{m.bestFor}</small></p>)}
                <p><small>+ lip-sync dubbing, upscale, subtitle, VFX</small></p></div>
            </div>
          </div>
        )}

        {tab === TABS[4] && (
          <div className="card">
            <h2>৫ · QC / Final Checks — score {qcScore}%</h2>
            <h3>Mark-এর ১০টা quality gate</h3>
            {gates.map((g) => (
              <div className="row" key={g.n} style={{ justifyContent: "space-between" }}>
                <span>{g.title}</span>
                <span className="badge" style={{ flex: "none" }}>{g.state}{g.errs ? ` · ${g.errs}টা বাধা` : ""}{g.warns ? ` · ${g.warns}টা সতর্কতা` : ""}</span>
              </div>
            ))}
            <hr style={{ borderColor: "rgba(255,255,255,.1)" }} />
            {issues.length === 0 ? <p>✅ সব check ঠিক আছে। Export করা যাবে।</p> :
              issues.map((x, i) => <p key={i}>{x.level === "err" ? "🛑" : "⚠"} {x.msg}</p>)}
            <hr style={{ borderColor: "rgba(255,255,255,.1)" }} />
            {p.shots.some((x) => x.status === "redo" || x.status === "generated") && <>
              <h3>৯ · শুধু ভুল shot redo</h3>
              {p.shots.map((x, i) => (x.status === "redo" || x.status === "generated") ? (
                <div className="row" key={x.id}>
                  <span>Shot {i + 1}. {x.title} — {x.status}, take {x.take}</span>
                  <button style={{ flex: "none" }} onClick={() => up({ shots: p.shots.map((y) => y.id === x.id ? { ...y, status: "redo", take: y.take + 1, firstFrame: "none" } : y) })}>↺ শুধু এই shot redo</button>
                </div>) : null)}
              <hr style={{ borderColor: "rgba(255,255,255,.1)" }} />
            </>}
            <p><small>চোখে check: পা পিছলাচ্ছে কিনা, পা ক্রস করছে কিনা, হাত ঠিক আছে কিনা, পোশাক বদলাচ্ছে কিনা, মুখ একই আছে কিনা, আলোর দিক একই কিনা। খারাপ হলে শুধু ওই shot redo, brief একটু বদলে (ধীরে হাঁটা / চওড়া frame)।</small></p>
          </div>
        )}

        {tab === TABS[5] && (
          <div>
            <h2>৬ · Timeline &amp; Export</h2>
            <div className="timeline">
              {p.shots.map((s, i) => (
                <div className="clip" key={s.id}><strong>{i + 1}. {s.title}</strong><br /><small>{s.secs}s · {modelFor(s).name}<br />First frame: {s.firstFrame}<br />Status: {s.status} · take {s.take}{s.cliff ? <><br />⚡ Cliffhanger</> : null}</small></div>
              ))}
            </div>
            <p>মোট {totalSecs}s · {approved}/{p.shots.length} approved · QC {qcScore}% · আনুমানিক {credits} credits · আছে {totalAvail} credits{credits > totalAvail ? " 🛑 credit কম" : ""}</p>
            <div className="card">
              <h3>৮ · Edit / music / sound checklist</h3>
              {([["joined", "Clip জোড়া মসৃণ (হঠাৎ লাফ নয়)"], ["music", "Music শুধু দরকারি জায়গায়, dialogue-এর নিচে হালকা"], ["sound", "দরকারি শব্দ আছে (পায়ের আওয়াজ, বৃষ্টি, দরজা)"], ["subtitle", "Subtitle check করা"], ["dubCN", "Chinese version save করা"], ["dubBN", "Bengali dub version save করা"], ["exported", "Final export করা"]] as [keyof EditCheck, string][]).map(([k, t]) => (
                <label key={k} style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 0" }}>
                  <input type="checkbox" checked={p.edit[k]} onChange={(e) => up({ edit: { ...p.edit, [k]: e.target.checked } })} /> {t}
                </label>
              ))}
            </div>
            <div className="row">
              <button className="pill btn-primary" disabled={!p.shots.some((x) => x.firstFrame === "approved") || !p.leoChecked} onClick={() => copy("সব prompt", p.shots.map((s, i) => s.firstFrame === "approved" ? `--- SHOT ${i + 1}: ${s.title} ---\nFIRST FRAME:\n${firstFramePrompt(p, s)}\n\nVIDEO:\n${videoPrompt(p, s)}` : `--- SHOT ${i + 1}: ${s.title} --- 🔒 first frame approve হয়নি, video prompt দেওয়া হয়নি`).join("\n\n"))}>📋 Approve হওয়া shot-এর prompt copy{!p.leoChecked ? " 🔒 LEO check বাকি" : ""}</button>
              <button className="pill btn-ghost" onClick={exportJSON}>⬇ Project JSON export</button>
              <label className="pill btn-ghost" style={{ textAlign: "center", cursor: "pointer" }}>⬆ JSON import<input type="file" accept=".json" style={{ display: "none" }} onChange={(e) => e.target.files?.[0] && importJSON(e.target.files[0])} /></label>
            </div>
            <p><small>Project browser-এ auto-save হয় (localStorage)। Edit: shot জোড়া, voice/music/subtitle বসানো, Chinese + Bengali দুই version save, তারপর PremKotha-তে release।</small></p>
          </div>
        )}
      </main>

      <section className="section">
        <div className="eyebrow">Why Leo leads long-form</div>
        <h2>একটা clip নয়, পুরো series মনে রাখে</h2>
        <div className="grid3">
          {[["Production memory", "চরিত্র/জায়গা/আলো/কণ্ঠ একবার lock — প্রতি shot-এ একই মুখ, একই পোশাক।"],
            ["Creative control", "Camera, হাঁটা, অভিনয় আলাদা আলাদা নির্দেশ — model নিজে থেকে বানাবে না।"],
            ["First frame first", "আগে প্রথম ছবি approve, তারপর motion — হাঁটার ভুল শুরুতেই ধরা পড়ে।"],
            ["Shot-level redo", "খারাপ shot শুধু আবার — পুরো episode নয়, credit বাঁচে।"],
            ["Model routing", "Dialogue-এ Kling, motion-এ Seedance, draft-এ সস্তা model — কাজ অনুযায়ী।"],
            ["Final checks (QC)", "মা-মেয়ে এক ঘর, হঠাৎ জায়গা বদল, cliffhanger নেই — export-এর আগে ধরা পড়ে।"]]
            .map(([t, d]) => <div className="card" key={t}><h3>{t}</h3><p>{d}</p></div>)}
        </div>
        <h2 style={{ marginTop: 40 }}>সৎ কথা</h2>
        <p>Frameo/Manto-র মতোই Leo AI Studio হলো production agent — গল্প সাজায়, memory ধরে রাখে, prompt বানায়, model বেছে দেয়, QC করে। ভিডিও নিজে বানায় বাইরের model (Seedance/Kling/Wan/Google Flow)। এখন API key বসানো নেই, তাই prompt copy করে বাইরের model-এ দিতে হয় — Leo নিজে video generate করে না; Mark অনুমতি দিলে API বসিয়ে সরাসরি generate হবে। Model-এর নাম/দাম টাকা দেওয়ার আগে আবার যাচাই করতে হবে।</p>
      </section>

      <footer>
        <div className="footgrid">
          <div><h4>Leo AI Studio v7</h4><p>Byte Dynamics<br />Outside Muse — নিজের website</p></div>
          <div><h4>Workflow</h4><p>Brief<br />Production Memory<br />Storyboard<br />First Frame<br />Model Routing<br />QC</p></div>
          <div><h4>Models</h4><p>{VIDEO_MODELS.length} video · {IMAGE_MODELS.length} image · {AUDIO_MODELS.length} audio</p></div>
          <div><h4>Language</h4><p>Chinese first<br />Bengali dub<br />Hindi পরে</p></div>
        </div>
        <p>Leo AI Studio v7 · {p.shots.length} shots · QC {qcScore}%</p>
      </footer>

      <div className="sticky-prompt">
        <input placeholder="Describe your video…" value={heroBrief} onChange={(e) => setHeroBrief(e.target.value)} />
        <button className="btn-primary" onClick={() => { if (heroBrief.trim()) up({ brief: heroBrief.trim() }); setTab(TABS[0]); document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" }); }}>→</button>
      </div>
    </div>
  );
}
