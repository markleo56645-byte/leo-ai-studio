"use client";
import { useEffect, useMemo, useState } from "react";
import { VIDEO_MODELS, IMAGE_MODELS, AUDIO_MODELS, routeModel } from "@/lib/models";

type Character = { id: string; name: string; look: string; wardrobe: string; voice: string; language: string; reference?: string; prop?: string; role?: string };
type Shot = { id: string; episode: number; scene: string; action: string; dialogue: string; camera: string; seconds: number; model: string; status: string; characters?: string; location?: string; continuity?: string; sound?: string; movement?: string };
type Sub = { id: string; start: string; end: string; text: string; lang: string };

const MOVEMENT_LOCK = "slow natural human walking at a calm normal pace, feet firmly contacting the ground with realistic weight shift, knees bending naturally, arms swinging gently, head and torso stable, hair and clothes moving only slightly with each step";
const APPROACH_LOCK = "show the full approach continuously in one unbroken shot: the person starts at a visible distance, walks step by step closer along a clear path, and only then reaches the other person or place — never appearing suddenly in front of anyone";
const COLLISION_LOCK = "if there is a bump/collision, both walking paths are visible first, they approach gradually, meet with only a gentle natural shoulder bump, take one small step back, regain balance naturally, and any papers/objects fall slowly with normal gravity — nobody is thrown, nobody flies or falls unrealistically";
const DEFAULT_MOVEMENT = "ধীরে স্বাভাবিক হাঁটা, দূর থেকে কাছে আসা পুরোটা দেখানো, হঠাৎ সামনে আসা/লাফ নয়";
const uid = () => Math.random().toString(36).slice(2, 9);
const TABS = ["গল্প/স্ক্রিপ্ট", "Character Bible", "Shot List", "Prompt Manager", "Model Router", "Timeline/Edit", "Voice/Dubbing/Subtitle", "Production Memory", "QC / Final Checks"] as const;

const DEFAULT_CHARS: Character[] = [
  { id: "c1", name: "নায়িকা", look: "East Asian/Korean drama look, long dark hair, pale makeup, pink lips", wardrobe: "Cream sweater + light jeans", voice: "Young sweet bright female", language: "Chinese → Bengali dub", reference: "nila-ref.webp (একটাই reference ছবি, সব দৃশ্যে)", prop: "রুপার বালা — সবসময় বাঁ হাতে", role: "নায়িকা" },
  { id: "c2", name: "CEO নায়ক", look: "Tall slim, sharp jaw, neat black hair, calm still face", wardrobe: "Dark three-piece suit", voice: "Deep calm young male", language: "Chinese → Bengali dub", reference: "arham-ref.webp (একটাই reference ছবি)", prop: "কালো গাড়ি, অফিসের ডেস্ক", role: "CEO নায়ক" },
];
const DEFAULT_SHOTS: Shot[] = [
  { id: "s1", episode: 1, scene: "সকাল, ছোট ঘর, জানালা দিয়ে রোদ", action: "নায়িকা বিছানা থেকে ওঠে, মায়ের কাশি শোনে", dialogue: "妈？ (মা?)", camera: "Close-up, slow push-in, vertical 9:16", seconds: 8, model: "Seedance 2.5", status: "ready", characters: "নায়িকা", location: "ছোট দুই-রুমের ফ্ল্যাট — নায়িকার নিজের রুম, মায়ের আলাদা রুম", continuity: "জানালা বাঁ দিকে, সকালের রোদ, ক্রিম সোয়েটার", sound: "পাখি, মায়ের কাশি, হালকা পিয়ানো", movement: "বিছানা থেকে ধীরে ওঠে, পা মাটিতে রেখে আস্তে দাঁড়ায়, হঠাৎ লাফ নয়" },
  { id: "s2", episode: 1, scene: "অফিস", action: "CEO ঢোকে, সবাই চুপ, নায়িকা তাকায়", dialogue: "—", camera: "Entrance, reaction close-ups", seconds: 8, model: "Kling 4", status: "ready", characters: "CEO নায়ক, নায়িকা", location: "CEO অফিস — বড় ডেস্ক, কাচের জানালা", continuity: "ডেস্ক মাঝখানে, CEO কালো স্যুট, নায়িকা ক্রিম সোয়েটার", sound: "দরজা, পায়ের শব্দ, নীরবতা", movement: "CEO দরজা দিয়ে ঢুকে ধীরে স্বাভাবিক হেঁটে ডেস্কের দিকে আসে, পুরো আসাটা দেখানো, হঠাৎ সামনে নয়" },
];

export default function Page() {
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS[0]);
  const [title, setTitle] = useState("নতুন Chinese Short Drama");
  const [story, setStory] = useState("গল্প এখানে লেখো: hook প্রথম ৩ সেকেন্ডে, প্রতি পর্বের শেষে cliffhanger।");
  const [script, setScript] = useState("পর্ব ১:\nদৃশ্য ১ — ...\nসংলাপ — ...");
  const [chars, setChars] = useState<Character[]>(DEFAULT_CHARS);
  const [shots, setShots] = useState<Shot[]>(DEFAULT_SHOTS);
  const [locations, setLocations] = useState<string[]>(["ছোট ফ্ল্যাট: নায়িকার রুম + মায়ের আলাদা রুম + রান্নাঘর (মা-মেয়ে এক রুমে নয়)","CEO অফিস: বড় ডেস্ক, কাচ, শহর দেখা যায়","প্রাসাদ-বাড়ি: বড় গেট, লম্বা রাস্তা, ঝরনা, সিঁড়ি","রাস্তা/গাড়ি: কালো গাড়ি, বডিগার্ড দুই পাশে"]);
  const [subs, setSubs] = useState<Sub[]>([{ id: "u1", start: "00:00", end: "00:03", text: "মা?", lang: "Bengali" }]);
  const [loaded, setLoaded] = useState(false);
  const [heroPrompt, setHeroPrompt] = useState("");
  const [word, setWord] = useState(0);
  const [feat, setFeat] = useState(0);
  const [faq, setFaq] = useState(-1);
  const WORDS=["series.","film.","micro-drama."];
  useEffect(()=>{const t=setInterval(()=>setWord(w=>(w+1)%3),2200);return ()=>clearInterval(t)},[]);
  const createFromPrompt=()=>{if(heroPrompt.trim()){setStory(heroPrompt);setTitle(heroPrompt.slice(0,60));}document.getElementById("studio")?.scrollIntoView({behavior:"smooth"});};
  const FEATURES=[["Production memory","চরিত্র, পোশাক, ঘর, prop — প্রতি shot-এ একই থাকে। Character Bible দিয়ে lock করা।"],["Creative control","Shot list, camera, ধীরে স্বাভাবিক হাঁটা, কাছে আসা পুরোটা দেখানো, সংলাপ — প্রতি দৃশ্য তুমি ঠিক করো।"],["Model routing","১৩টা video + ১১টা image model থেকে shot অনুযায়ী সেরাটা বাছে।"],["Final checks","Continuity, subtitle, voice, cliffhanger — release-এর আগে check।"]];
  const FRAMES=[["CEO Romance","চুক্তির বউ, আসল ভালোবাসা","linear-gradient(160deg,#3b1054,#e91e63)"],["Revenge","গরিব মেয়েটাই আসল মালিক","linear-gradient(160deg,#102a43,#0ea5a4)"],["Family","শাশুড়ি জানত না","linear-gradient(160deg,#3a2a05,#d97706)"],["Hindi Drama","पति ने निकाला, बॉस बन गई","linear-gradient(160deg,#1e1b4b,#7566ff)"],["Wedding","শাদির রাতে দুলহান বদলে গেল","linear-gradient(160deg,#450a0a,#dc2626)"]];

  useEffect(() => {
    try {
      const raw = localStorage.getItem("leo-ai-studio-v4") || localStorage.getItem("leo-ai-studio-v3");
      if (raw) { const d = JSON.parse(raw); setTitle(d.title ?? title); setStory(d.story ?? story); setScript(d.script ?? script); setChars(d.chars ?? chars); setShots(d.shots ?? shots); setSubs(d.subs ?? subs); if(d.locations) setLocations(d.locations); }
    } catch {}
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem("leo-ai-studio-v4", JSON.stringify({ title, story, script, chars, shots, subs, locations }));
  }, [loaded, title, story, script, chars, shots, subs, locations]);

  const totalSec = useMemo(() => shots.reduce((a, s) => a + (+s.seconds || 0), 0), [shots]);
  const estCredits = useMemo(() => shots.reduce((a, s) => {
    const m = VIDEO_MODELS.find((x) => x.name === s.model);
    return a + (m?.creditsPerSec ?? 0) * (+s.seconds || 0);
  }, 0), [shots]);

  const presentChars = (s: Shot) => { const names=(s.characters||"").split(",").map(x=>x.trim()).filter(Boolean); const found=chars.filter(c=>names.includes(c.name)); return found.length?found:chars; };
  const promptFor = (s: Shot) =>
    `Photorealistic live-action Chinese short drama, vertical 9:16, ${s.seconds}-second clip, one continuous shot with no cut in the middle of any walk. LOCATION LOCK (same set every time): ${s.location||s.scene}. Scene: ${s.scene}. Action/blocking: ${s.action}. MOVEMENT / WALKING LOCK (most important, follow exactly): ${s.movement||DEFAULT_MOVEMENT}. Everyone moves with ${MOVEMENT_LOCK}. ${APPROACH_LOCK}. ${COLLISION_LOCK}. Keep the same screen direction and walking path for the whole clip, keep feet visible or naturally framed so steps read clearly, and let the camera follow smoothly at walking speed without shaking, zooming suddenly, or cutting away mid-step. CONTINUITY OF MOVEMENT: start position, walking direction, speed, posture and end position must match the previous and next shot; a person who was walking left-to-right keeps walking left-to-right. ONLY these characters appear: ${presentChars(s).map((c) => `${c.name} [reference: ${c.reference||"same reference photo"}] same face/hair: ${c.look}, wearing ${c.wardrobe}, signature prop: ${c.prop||"none"}`).join("; ")}. CONTINUITY LOCK: ${s.continuity||"same light direction, same room, same wardrobe as previous shot"}. Camera: ${s.camera}. Dialogue (Mandarin, lip-sync, short line): "${s.dialogue}". Sound: ${s.sound||"natural sounds where needed, soft natural footsteps matching each step"}; light emotional piano/strings under dialogue only. East Asian faces for everyone including background people. No cartoon, no plastic faces, no changing faces, no wardrobe change, no sudden location jump, no extra characters, no teleporting, no sudden appearance in front of another person, no jumping, no floating, no sliding feet, no running unless the script explicitly says run, no fast-motion walking, no unrealistic falling or being thrown. End on reaction close-up / cliffhanger. Model: ${s.model}.`;
  const qcIssues = useMemo(()=>{ const out:string[]=[]; shots.forEach((s,i)=>{ const n=`পর্ব ${s.episode} Shot ${i+1}`; if(!s.dialogue||s.dialogue==="—")out.push(`${n}: সংলাপ নেই — প্রতি দৃশ্যে কথা থাকতে হবে`); if(!s.characters)out.push(`${n}: কোন চরিত্র আছে লেখা নেই`); if(!s.location)out.push(`${n}: location lock নেই — ঘর বদলে যেতে পারে`); if(!s.continuity)out.push(`${n}: continuity lock নেই — আলো/পোশাক বদলাতে পারে`); if(s.seconds>10)out.push(`${n}: ${s.seconds}s — clip ৮–১০ সেকেন্ডে রাখো`); if(/একই ঘর|same room/i.test(s.scene+s.action))out.push(`${n}: মা-মেয়ে একই ঘরে নয় — আলাদা রুম দেখাও`); const moveText=(s.action+" "+(s.movement||"")); const walks=/হাঁট|walk|ঢোক|ঢুকে|আসে|আসছে|যায়|যাচ্ছে|ধাক্কা|bump|collision|দৌড়|run|এগিয়ে|approach/i.test(moveText); if(walks&&!s.movement)out.push(`${n}: হাঁটা/চলাচল লেখা নেই — ধীরে স্বাভাবিক হাঁটা, দূর থেকে কাছে আসা পুরোটা দেখাও`); if(walks&&s.movement&&!/ধীরে|আস্তে|স্বাভাবিক|slow|natural|কাছে আসা|approach/i.test(s.movement))out.push(`${n}: হাঁটা ধীরে/স্বাভাবিক লেখা নেই — movement-এ ধীরে স্বাভাবিক হাঁটা লেখো`); if(/হঠাৎ|suddenly|teleport|লাফ|jump|উড়ে|ছিটকে|ফেলে দিল|thrown/i.test(s.action))out.push(`${n}: হঠাৎ আসা/লাফ/ছিটকে পড়া আছে — বাদ দিয়ে ধীরে কাছে আসা দেখাও`); if(/ধাক্কা|bump|collision/i.test(s.action)&&!/কাছে আসা|approach|দূর থেকে|আস্তে|ধীরে/i.test(s.movement||""))out.push(`${n}: ধাক্কা আছে কিন্তু আগে কাছে আসা দেখানো নেই — দুজনের হাঁটার পথ দেখিয়ে আস্তে ধাক্কা`); if(/দৌড়|run/i.test(s.action)&&!/দরকার|জরুরি|urgent/i.test(s.action+(s.movement||"")))out.push(`${n}: দৌড় আছে — দরকার না হলে ধীরে হাঁটা রাখো`); const prev=shots[i-1]; if(prev&&prev.location&&s.location&&prev.location!==s.location&&!/রাস্তা|বের|হাঁট|গাড়ি|পৌঁছ/.test(s.action))out.push(`${n}: জায়গা হঠাৎ বদলেছে — বের হওয়া/রাস্তা/পৌঁছানো দেখাও`); }); chars.forEach(c=>{ if(!c.reference)out.push(`চরিত্র ${c.name}: reference ছবি lock নেই`); if(!c.voice)out.push(`চরিত্র ${c.name}: কণ্ঠ ঠিক করা নেই`); }); if(!/cliffhanger|রহস্য|শেষে/i.test(story+script))out.push("গল্পে cliffhanger লেখা নেই — প্রতি পর্বের শেষে রহস্য রাখো"); return out; },[shots,chars,story,script]);
  const breakdown = () => { const lines=story.split(/\n|।/).map(x=>x.trim()).filter(x=>x.length>8).slice(0,10); if(!lines.length)return; setShots(lines.map((l,i)=>({id:uid(),episode:1,scene:i===0?"সকাল, ছোট ফ্ল্যাট, জানালা দিয়ে রোদ":l.slice(0,60),action:l,dialogue:"",camera:i===0?"Close-up, slow push-in, vertical 9:16":"Reaction close-ups, vertical 9:16",seconds:8,model:routeModel(l).name,status:"ready",characters:chars[0]?.name||"",location:locations[0]||"",continuity:"একই আলো, একই পোশাক, একই ঘর",sound:"স্বাভাবিক শব্দ, পায়ের নরম শব্দ, হালকা music সংলাপের নিচে",movement:DEFAULT_MOVEMENT}))); setTab("Shot List"); };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify({ title, story, script, chars, shots, subs, prompts: shots.map(promptFor) }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "leo-ai-studio-project.json"; a.click();
  };
  const move = (i: number, d: number) => setShots((p) => { const n = [...p]; const j = i + d; if (j < 0 || j >= n.length) return p; [n[i], n[j]] = [n[j], n[i]]; return n; });

  return (
    <div>
      <div className="announce">✦ Leo AI Studio — Chinese/Korean style short drama, এখন নিজের ওয়েবসাইটে</div>
      <header>
        <div><div className="logo">🦁 Leo <b>AI Studio</b></div><div className="sub">Byte Dynamics • Muse-এর বাইরে নিজের ওয়েবসাইট</div></div>
        <div className="row" style={{ flex: "none" }}>
          <span className="badge">{shots.length} shots</span><span className="badge">{totalSec}s</span><span className="badge">~{estCredits} credits</span>
          <button className="pill btn-ghost" onClick={exportJSON}>Export</button>
          <button className="pill btn-primary" onClick={createFromPrompt}>Start creating</button>
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow">AI filmmaking agent for short drama</div>
        <h1>Production intelligence for your whole <em>{WORDS[word]}</em></h1>
        <p>গল্প দাও — স্ক্রিপ্ট, চরিত্র, shot, prompt, voice, edit। Seedance, Kling, Wan-সহ সেরা model দিয়ে Chinese/Korean style-এ আসল মনে হওয়া drama।</p>
        <div className="promptbox">
          <label>What are we making today?</label>
          <textarea placeholder="Describe your video — যেমন: CEO-র চুক্তির বউ, এক বছর পর অফিসে দেখা, সে চিনতে পারে না…" value={heroPrompt} onChange={(e)=>setHeroPrompt(e.target.value)} />
          <div className="promptrow"><span><span className="badge">9:16</span><span className="badge">Chinese → Bengali dub</span><span className="badge">27 models</span></span>
          <button className="pill btn-primary" onClick={createFromPrompt}>Create →</button></div>
        </div>
      </section>

      <div className="filmstrip">{FRAMES.map(f=>(<div className="frame" key={f[0]} style={{background:f[2]}}>{f[0]}<small>{f[1]}</small></div>))}</div>

      <section className="section">
        <div className="eyebrow">Why Leo leads long-form</div><h2>একটা সিরিজ, শুরু থেকে শেষ পর্যন্ত।</h2>
        <div className="tabs">{FEATURES.map((f,i)=>(<button key={f[0]} className={feat===i?"on":""} onClick={()=>setFeat(i)}>{f[0]}</button>))}</div>
        <div className="card"><h3>{FEATURES[feat][0]}</h3><p>{FEATURES[feat][1]}</p></div>
      </section>

      <section className="section">
        <div className="eyebrow">Made in Leo AI Studio</div><h2>যা যা বানানো যায়</h2>
        <div className="grid3">{["Chinese Short Drama","Bengali Dubbed Series","Hindi Micro-drama","CEO Romance","Revenge / Identity Reveal","Family Conspiracy"].map(x=>(<div className="card" key={x}><h3>{x}</h3><small>Vertical 9:16 • hook ৩ সেকেন্ডে • প্রতি পর্বে cliffhanger</small></div>))}</div>
      </section>

      <section className="section">
        <div className="eyebrow">Two ways to start</div><h2>দুইভাবে শুরু</h2>
        <div className="grid3">
          <div className="card"><div className="eyebrow">01 In the studio</div><h3>Plan. Make. Cut. Release.</h3><p>নিচের studio-তে গল্প, চরিত্র, shot list, prompt, timeline, voice — সব এক জায়গায়।</p></div>
          <div className="card"><div className="eyebrow">02 With models</div><h3>সেরা model, প্রতি shot-এ</h3><p>Seedance 2.5 default, dialogue-এ Kling 4, edit-এ Wan 3.0 — router নিজে বাছে।</p></div>
        </div>
      </section>

      <section className="section" id="studio">
        <div className="eyebrow">The studio</div><h2>তোমার production studio</h2>
      </section>
      <nav className="studio-nav">{TABS.map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}</nav>
      <main>
        {tab === "গল্প/স্ক্রিপ্ট" && (
          <section className="card"><h2>গল্প / স্ক্রিপ্ট</h2>
            <label>সিরিজের নাম</label><input value={title} onChange={(e) => setTitle(e.target.value)} />
            <label>গল্প (hook, twist, cliffhanger)</label><textarea value={story} onChange={(e) => setStory(e.target.value)} />
            <label>স্ক্রিপ্ট (পর্ব অনুযায়ী)</label><textarea style={{ minHeight: 220 }} value={script} onChange={(e) => setScript(e.target.value)} />
            <button onClick={breakdown}>গল্প থেকে Shot ভাগ করো (Frameo style)</button><small>নিয়ম: প্রথম ৩ সেকেন্ডে hook, প্রতি ~১০ সেকেন্ডে turn, শেষ ৩–৫ সেকেন্ডে cliffhanger। Chinese আগে, পরে Bengali dubbing — দুই ভাষাতেই save/release।</small>
          </section>
        )}

        {tab === "Character Bible" && (
          <section><div className="row"><h2 style={{ flex: 3 }}>Character Bible — চেহারা/পোশাক/কণ্ঠ lock</h2>
            <button onClick={() => setChars([...chars, { id: uid(), name: "নতুন চরিত্র", look: "", wardrobe: "", voice: "", language: "Chinese → Bengali dub" }])}>+ চরিত্র যোগ</button></div>
            <div className="grid">{chars.map((c, i) => (
              <div className="card" key={c.id}>
                <label>নাম</label><input value={c.name} onChange={(e) => setChars(chars.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} />
                <label>চেহারা (reference lock)</label><textarea value={c.look} onChange={(e) => setChars(chars.map((x, j) => j === i ? { ...x, look: e.target.value } : x))} />
                <label>পোশাক</label><input value={c.wardrobe} onChange={(e) => setChars(chars.map((x, j) => j === i ? { ...x, wardrobe: e.target.value } : x))} />
                <label>কণ্ঠের ধরন</label><input value={c.voice} onChange={(e) => setChars(chars.map((x, j) => j === i ? { ...x, voice: e.target.value } : x))} />
                <label>ভাষা</label><input value={c.language} onChange={(e) => setChars(chars.map((x, j) => j === i ? { ...x, language: e.target.value } : x))} />
                <label>Reference ছবি (lock)</label><input value={c.reference||""} onChange={(e) => setChars(chars.map((x, j) => j === i ? { ...x, reference: e.target.value } : x))} /><label>Signature prop</label><input value={c.prop||""} onChange={(e) => setChars(chars.map((x, j) => j === i ? { ...x, prop: e.target.value } : x))} /><button onClick={() => setChars(chars.filter((_, j) => j !== i))}>মুছো</button>
              </div>))}
            </div><small>প্রতি চরিত্রের একটা reference ছবি আগে বানিয়ে সব দৃশ্যে সেটাই ব্যবহার — তাহলেই চেহারা ঠিক থাকে।</small></section>
        )}

        {tab === "Shot List" && (
          <section><div className="row"><h2 style={{ flex: 3 }}>Shot List — দৃশ্য ভাগ</h2>
            <button onClick={() => setShots([...shots, { id: uid(), episode: 1, scene: "", action: "", dialogue: "", camera: "Close-up, vertical 9:16", seconds: 8, model: routeModel("").name, status: "ready", movement: DEFAULT_MOVEMENT }])}>+ Shot যোগ</button></div>
            {shots.map((s, i) => (
              <div className="card" key={s.id}><div className="row">
                <div><label>পর্ব</label><input type="number" value={s.episode} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, episode: +e.target.value } : x))} /></div>
                <div><label>সেকেন্ড</label><input type="number" value={s.seconds} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, seconds: +e.target.value } : x))} /></div>
                <div><label>Model (router সাজেশন: {routeModel(s.action + s.dialogue).name})</label>
                  <select value={s.model} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, model: e.target.value } : x))}>
                    {VIDEO_MODELS.map((m) => <option key={m.name}>{m.name}</option>)}
                  </select></div>
                <div><label>Status</label><select value={s.status} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, status: e.target.value } : x))}>
                  <option>ready</option><option>generating</option><option>done</option><option>rejected</option></select></div>
              </div>
                <label>জায়গা/দৃশ্য</label><input value={s.scene} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, scene: e.target.value } : x))} />
                <label>কে কী করবে / হাঁটবে</label><textarea value={s.action} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, action: e.target.value } : x))} />
                <label>হাঁটা / চলাচল (movement lock — ধীরে, কাছে আসা পুরোটা)</label><textarea value={s.movement||""} placeholder="যেমন: দূর থেকে ধীরে স্বাভাবিক হেঁটে কাছে আসে, হঠাৎ সামনে নয়; ধাক্কা হলে আস্তে কাঁধে লাগে, এক পা পিছিয়ে সামলে নেয়" onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, movement: e.target.value } : x))} />
                <label>সংলাপ (Chinese + বাংলা মানে)</label><input value={s.dialogue} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, dialogue: e.target.value } : x))} />
                <label>Camera</label><input value={s.camera} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, camera: e.target.value } : x))} />
                <label>কোন চরিত্র আছে (কমা দিয়ে)</label><input value={s.characters||""} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, characters: e.target.value } : x))} /><label>Location lock</label><input value={s.location||""} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, location: e.target.value } : x))} /><label>Continuity lock (আলো/ঘর/পোশাক)</label><input value={s.continuity||""} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, continuity: e.target.value } : x))} /><label>শব্দ / music</label><input value={s.sound||""} onChange={(e) => setShots(shots.map((x, j) => j === i ? { ...x, sound: e.target.value } : x))} /><div className="row"><button onClick={() => setShots(shots.map((x, j) => j === i ? { ...x, status: "done" } : x))}>✓ Approve shot</button><button onClick={() => setShots(shots.map((x, j) => j === i ? { ...x, status: "rejected" } : x))}>↺ Redo এই shot-ই</button></div><button onClick={() => setShots(shots.filter((_, j) => j !== i))}>মুছো</button>
              </div>))}
          </section>
        )}

        {tab === "Prompt Manager" && (
          <section><h2>Prompt Manager — ready English prompt প্রতি shot-এর</h2>
            {shots.map((s, i) => (
              <div className="card" key={s.id}><b>পর্ব {s.episode} • Shot {i + 1} • {s.model}</b>
                <pre>{promptFor(s)}</pre>
                <button onClick={() => navigator.clipboard.writeText(promptFor(s))}>Copy prompt</button>
              </div>))}
            <small>এক clip একবারই generate — আবার বানাতে হলে অনুমতি লাগবে।</small></section>
        )}

        {tab === "Model Router" && (
          <section>
            <h2>Model Router — ওরা যেগুলো দিয়ে বানায়, আমরাও সেগুলো</h2>
            <div className="card"><h3>ভিডিও — ১৩টা</h3><table><thead><tr><th>Model</th><th>কাজ</th><th>Length</th><th>Sound</th><th>Credits/s</th></tr></thead>
              <tbody>{VIDEO_MODELS.map((m) => <tr key={m.name}><td>{m.name}</td><td>{m.bestFor}</td><td>{m.length}</td><td>{m.sound}</td><td>{m.creditsPerSec}</td></tr>)}</tbody></table></div>
            <div className="card"><h3>ছবি — ১১টা</h3><table><tbody>{IMAGE_MODELS.map((m) => <tr key={m.name}><td>{m.name}</td><td>{m.bestFor}</td></tr>)}</tbody></table></div>
            <div className="card"><h3>Voice / Music</h3><table><tbody>{AUDIO_MODELS.map((m) => <tr key={m.name}><td>{m.name}</td><td>{m.bestFor}</td></tr>)}</tbody></table>
              <small>আরো: lip-sync dubbing (৮৭ ভাষা), upscale, subtitle, VFX/green-screen। API key পরে বসালে এখান থেকেই সরাসরি generate হবে — এখন prompt copy করে model-এ বসাতে হয়।</small></div>
          </section>
        )}

        {tab === "Timeline/Edit" && (
          <section><h2>Timeline / Edit — মোট {totalSec} সেকেন্ড</h2>
            <div className="timeline">{shots.map((s, i) => (
              <div className="clip" key={s.id}><b>#{i + 1}</b> পর্ব {s.episode}<br />{s.scene || "দৃশ্য"}<br /><small>{s.seconds}s • {s.model} • {s.status}</small>
                <div className="row"><button onClick={() => move(i, -1)}>←</button><button onClick={() => move(i, 1)}>→</button></div>
              </div>))}
            </div>
            <div className="card">Edit নিয়ম: হাঁটা ধীরে স্বাভাবিক, পা মাটিতে, দূর থেকে কাছে আসা পুরোটা এক shot-এ, হঠাৎ সামনে আসা/লাফ/ছিটকে পড়া নয়, ধাক্কা হলে আস্তে কাঁধে লেগে এক পা পিছিয়ে সামলে নেওয়া। হঠাৎ জায়গা বদল নয় — বের হওয়া, রাস্তা, পৌঁছানো দেখাও। আলো/ঘর/চেহারা/পোশাক হঠাৎ বদলাবে না। সংলাপের নিচে হালকা music, যেখানে দরকার সেখানে শব্দ। শেষে cliffhanger + hard cut।</div>
          </section>
        )}

        {tab === "Voice/Dubbing/Subtitle" && (
          <section>
            <div className="card"><h3>Voice — প্রতি চরিত্রে আলাদা কণ্ঠ</h3>
              {chars.map((c) => <p key={c.id}><b>{c.name}</b> — {c.voice} • {c.language} <span className="badge">ElevenLabs</span></p>)}
              <small>Music: Lyria / licensed real tracks, হালকা করে সংলাপের নিচে। Sound effects: Seed Audio।</small></div>
            <div className="card"><h3>Dubbing</h3><p>আগে Chinese master, তারপর Bengali dubbing lip-sync সহ — দুই ভাষাতেই save ও release। Hindi পরে।</p></div>
            <div className="row"><h3 style={{ flex: 3 }}>Subtitle</h3>
              <button onClick={() => setSubs([...subs, { id: uid(), start: "00:00", end: "00:03", text: "", lang: "Bengali" }])}>+ লাইন যোগ</button></div>
            {subs.map((u, i) => (
              <div className="card" key={u.id}><div className="row">
                <input value={u.start} onChange={(e) => setSubs(subs.map((x, j) => j === i ? { ...x, start: e.target.value } : x))} />
                <input value={u.end} onChange={(e) => setSubs(subs.map((x, j) => j === i ? { ...x, end: e.target.value } : x))} />
                <input value={u.lang} onChange={(e) => setSubs(subs.map((x, j) => j === i ? { ...x, lang: e.target.value } : x))} />
              </div>
                <input value={u.text} placeholder="Subtitle লেখা" onChange={(e) => setSubs(subs.map((x, j) => j === i ? { ...x, text: e.target.value } : x))} />
                <button onClick={() => setSubs(subs.filter((_, j) => j !== i))}>মুছো</button>
              </div>))}
          </section>
        )}
        {tab === "Production Memory" && (
          <section><h2>Production Memory — Frameo/Manto-র মতো সব মনে রাখে</h2>
            <div className="card"><h3>চরিত্র memory</h3>{chars.map(c=><p key={c.id}><b>{c.name}</b> — {c.look} • {c.wardrobe} • ref: {c.reference||"নেই"} • prop: {c.prop||"নেই"} • কণ্ঠ: {c.voice}</p>)}</div>
            <div className="card"><h3>জায়গা memory (একই সেট বারবার)</h3>{locations.map((l,i)=><div className="row" key={i}><input value={l} onChange={e=>setLocations(locations.map((x,j)=>j===i?e.target.value:x))} /><button onClick={()=>setLocations(locations.filter((_,j)=>j!==i))}>মুছো</button></div>)}
            <button onClick={()=>setLocations([...locations,"নতুন জায়গা: "])}>+ জায়গা যোগ</button>
            <small>নিয়ম: মায়ের আলাদা রুম, নায়িকার আলাদা রুম। ঘর/আলো/পোশাক হঠাৎ বদলাবে না। হাঁটার দিক, গতি, শুরু আর শেষের জায়গা প্রতি shot-এ মিলবে। বাইরে গেলে বের হওয়া → রাস্তা → পৌঁছানো দেখাতে হবে।</small></div>
            <div className="card"><h3>গল্প memory</h3><p>{title}</p><p>{story}</p><small>Hook ৩ সেকেন্ডে, প্রতি ১০ সেকেন্ডে turn, শেষে cliffhanger। Chinese master আগে, Bengali dub পরে।</small></div>
          </section>
        )}
        {tab === "QC / Final Checks" && (
          <section><h2>QC / Final Checks — release-এর আগে</h2>
            <div className="card">{qcIssues.length===0?<p>✓ সব ঠিক আছে — চরিত্র, সংলাপ, হাঁটা/চলাচল, location, continuity, cliffhanger ঠিক।</p>:qcIssues.map((q,i)=><p key={i}>⚠ {q}</p>)}
            <small>মোট {shots.length} shots • {totalSec} সেকেন্ড • ~{estCredits} credits। এক clip একবারই generate, redo শুধু ওই shot-এর, অনুমতি নিয়ে।</small></div>
          </section>
        )}
      </main>
      <section className="section">
        <div className="eyebrow">Pricing</div><h2>Free দিয়ে শুরু। পরে বাড়াও।</h2>
        <div className="grid3">
          <div className="card"><h3>Free</h3><div className="price">৳0</div><p>Free model limit দিয়ে শুরু, studio-র সব panel।</p><button className="pill btn-primary" onClick={createFromPrompt}>Start free</button></div>
          <div className="card rec"><span className="badge">RECOMMENDED</span><h3>Creator</h3><div className="price">পরে</div><p>Paid model credit এলে বেশি পর্ব, দ্রুত generate। দাম Mark ঠিক করবে।</p></div>
          <div className="card"><h3>Studio</h3><div className="price">পরে</div><p>একসাথে অনেক সিরিজ, PremKotha release pipeline।</p></div>
        </div>
      </section>
      <section className="section">
        <div className="eyebrow">Questions</div><h2>Answered plainly.</h2>
        {[["দিনে কয়টা ভিডিও বানানো যাবে?","Model-এর free limit-এর উপর। একটা পুরো সিরিজ বানানো যাবে, ভাগে ভাগে — একদিনে সব না।"],["চেহারা কি একই থাকবে?","Character Bible + reference ছবি lock করে প্রতি shot-এ একই মুখ/পোশাক রাখা হয়।"],["কোন ভাষায় হবে?","আগে Chinese, পরে Bengali lip-sync dubbing — দুই ভাষাতেই save/release। Hindi পরে।"],["টাকা লাগবে?","শুরুতে না। বেশি বানাতে গেলে paid model credit লাগতে পারে।"]].map((q,i)=>(
          <div className="faq" key={q[0]} onClick={()=>setFaq(faq===i?-1:i)}><b>{q[0]}</b> {faq===i?"−":"+"}{faq===i&&<p>{q[1]}</p>}</div>))}
      </section>
      <section className="section"><p className="quote">“Drama is life with the dull bits cut out.”</p>
        <div style={{textAlign:"center"}}><button className="pill btn-primary" onClick={createFromPrompt}>Start creating</button></div></section>
      <footer>
        <div className="footgrid">
          <div><h4>Leo AI Studio</h4><p>AI film &amp; short drama production system by Byte Dynamics.</p></div>
          <div><h4>Product</h4><p>Story • Characters<br/>Shot List • Prompts<br/>Timeline • Dubbing</p></div>
          <div><h4>Models</h4><p>Seedance • Kling • Wan<br/>GPT Image • Nano Banana<br/>ElevenLabs • Lyria</p></div>
          <div><h4>Company</h4><p>Byte Dynamics<br/>PremKotha<br/>© 2026 Leo AI Studio</p></div>
        </div>
        <small>Leo AI Studio v4 • Project browser-এ save থাকে, Export দিয়ে file নামানো যায়। API key বসালে এখান থেকেই সরাসরি generate হবে।</small>
      </footer>
      <div className="sticky-prompt"><span>🦁</span><input placeholder="Describe your idea…" value={heroPrompt} onChange={(e)=>setHeroPrompt(e.target.value)} onKeyDown={(e)=>{if(e.key==="Enter")createFromPrompt();}} /><button className="btn-primary" onClick={createFromPrompt}>→</button></div>
    </div>
  );
}
