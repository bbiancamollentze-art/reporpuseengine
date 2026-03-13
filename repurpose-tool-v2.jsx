import { useState } from "react";

// ─── THREAD FORMATS from ThreadEngine PDF ───────────────────────────────────
const THREAD_FORMATS = [
  {
    id: "long_listicle",
    label: "Long-Form Listicle",
    tag: "LONG",
    icon: "📋",
    desc: "Numbered deep-dive. 8–12 points with context.",
    example: `"I'm 26. Here are 21 controversial truths about Gen Z workers..."`,
  },
  {
    id: "transformation",
    label: "Transformation Thread",
    tag: "LONG",
    icon: "🔄",
    desc: "Before → After. Personal story arc with lessons.",
    example: `"When I was 20: broke, depressed. Now I'm 26: thriving..."`,
  },
  {
    id: "two_by_three",
    label: "2×3 Contrast",
    tag: "SHORT",
    icon: "⚡",
    desc: "Two sets of 3 bullets. Contrast, compare, flip.",
    example: `"Do more: X Y Z. Do less: X Y Z."`,
  },
  {
    id: "one_liner",
    label: "Heavy-Hitting One-Liner",
    tag: "SHORT",
    icon: "🎯",
    desc: "One sentence that punches hard. No fluff.",
    example: `"Everything in life gets easier the healthier your body is."`,
  },
  {
    id: "dont_instead",
    label: "Don't / Instead",
    tag: "SHORT",
    icon: "↩️",
    desc: "Flip a common belief. Don't do X, do Y instead.",
    example: `"Don't distract yourself. Instead: feel that tightness in your chest."`,
  },
  {
    id: "refute_belief",
    label: "Refute Popular Belief",
    tag: "MEDIUM",
    icon: "❌",
    desc: "Quote a popular idea. Destroy it. Offer the truth.",
    example: `"'Do what makes you happy' is terrible advice. Instead: do what gives you purpose."`,
  },
];

// ─── OUTPUT FORMATS ──────────────────────────────────────────────────────────
const OUTPUT_FORMATS = [
  { id: "threads", label: "Threads Posts", icon: "🧵", platform: "threads" },
  { id: "x_twitter", label: "X / Twitter", icon: "𝕏", platform: "x" },
  { id: "instagram_post", label: "Instagram Post", icon: "📸", platform: "instagram" },
  { id: "instagram_carousel", label: "Instagram Carousel", icon: "🎠", platform: "instagram" },
  { id: "blog", label: "Blog Post", icon: "✍️", platform: "blog" },
  { id: "youtube", label: "YouTube Script", icon: "▶️", platform: "video" },
  { id: "newsletter", label: "Newsletter", icon: "📩", platform: "email" },
  { id: "podcast", label: "Podcast Script", icon: "🎙️", platform: "audio" },
];

const LENGTHS = [
  { id: "short", label: "Short", sub: "Tight & punchy" },
  { id: "medium", label: "Medium", sub: "Balanced" },
  { id: "long", label: "Long", sub: "Full depth" },
];

// ─── SYSTEM PROMPT BUILDER ───────────────────────────────────────────────────
function buildSystemPrompt({ outputFormat, threadFormat, length, background, voice }) {
  const isThreads = ["threads", "x_twitter"].includes(outputFormat);

  const threadFormatInstructions = {
    long_listicle: `
FORMAT: Long-Form Listicle Thread (8–12 posts)
- Post 1: Hook. Bold claim + credibility + promise. E.g. "I'm [X]. Here are [N] things about [topic] that will [result]:"
- Posts 2–10+: Each numbered point stands alone. Each point has: the claim + 1-2 sentences of real explanation. No fluff.
- Final post: Mic drop conclusion + CTA (follow/repost). No "in conclusion".
- Make each numbered point feel like its own tweet — people repost individual ones.`,

    transformation: `
FORMAT: Transformation Thread (6–10 posts)
- Post 1: Hook. Start with the "before" state in vivid, honest terms. E.g. "When I was [age] I [felt/was/did X]."
- Post 2: The gap. What changed? What was the turning point?
- Posts 3–8: The specific things they did. Each step is short, real, actionable.
- Post 9: The "after" state — specific, grounded, NOT bragging.
- Final post: The bigger truth. Why this matters for the reader. CTA.`,

    two_by_three: `
FORMAT: 2×3 Contrast Post (1–2 posts, short-form)
- Structure: Two groups of exactly 3 bullet points that contrast.
- Group 1 label (e.g. "Do more:", "Me at 20:", "Society thinks you're normal if:")
- 3 short bullet points
- Group 2 label (the contrast — "Do less:", "Me at 26:", "Society thinks you're weird if:")
- 3 short bullet points
- Final line: One punchy conclusion sentence. No fluff.
- Keep entire post under 280 chars if possible, or split into 2 posts max.`,

    one_liner: `
FORMAT: Heavy-Hitting One-Liner (1 post)
- This is ONE sentence. Maybe two.
- It must be an insight that feels obvious in hindsight but nobody says.
- No setup. No explanation. The words carry all the weight.
- Grade 4 reading level. No big words.
- Examples of the vibe: "Everything gets easier the healthier your body is." / "Your routines make you efficient. Your adventures make you alive."`,

    dont_instead: `
FORMAT: Don't / Instead Post (1–2 posts)
- Start with "When you feel [X]" or "Don't:" — set up the wrong instinct people have
- Don't: [3 things people wrongly do]
- Instead: [3 things they should do]
- Final line: One sentence that lands the lesson.
- Can also use "You don't need X / You need Y" or "Success is not X / Success is Y" structure.`,

    refute_belief: `
FORMAT: Refute Popular Belief (1–3 posts)
- Post 1: Quote the popular belief in quotes. Then: "Wrong." or "Terrible advice." or "This is a lie."
- Post 2: Explain WHY it's wrong. Keep it short. Be specific. Use personal experience or a real fact.
- Post 3 (optional): What the truth actually is. What to do instead. End with a mic drop.`,
  };

  const baseRules = `
WRITING RULES — NON-NEGOTIABLE:
1. Grade 4 English. Short words. Short sentences. Real talk.
2. Sound like texting a smart friend at 2am. Not a LinkedIn post.
3. BANNED phrases: "In today's world", "Let's dive in", "Game-changer", "Leverage", "Delve", "It's important to note", "In conclusion", "At the end of the day", "Unlock your potential", "Journey", "Empower"
4. No filler. Every sentence earns its place. Cut anything that doesn't add.
5. Use "you" and "your" constantly. Speak to one person.
6. Use contractions. Use incomplete sentences when they hit harder.
7. Vary sentence length. Short punch. Then a slightly longer one that breathes. Then short again.
8. Don't explain things the reader already knows. Skip the obvious.
9. Use numbers and specifics. Not "many people" — "most 20-year-olds". Not "a long time" — "7 years".
10. Spacing: Press enter after 1–2 sentences. No big blocks of text.
11. Active voice only. "A shark attacked me" not "I was attacked by a shark."
12. No words ending in -ing where possible. "I walk" > "I'm walking".
13. No adverbs: basically, literally, really, very, quite, somewhat, honestly, genuinely.
14. If you can cut 20% of the words without losing meaning — cut them.
`;

  const voiceSection = `
WRITER'S BACKGROUND:
${background || "A creator who shares ideas from real experience."}

HOW THEY SOUND (match this voice exactly):
${voice || "Direct. No performance. Like they're thinking out loud."}
`;

  const lengthNote = `
LENGTH: ${length}
- short = minimum words to land the idea. Ruthlessly trimmed.
- medium = enough to give real context, not a word more.
- long = full depth, multiple examples, but still zero fluff.
`;

  const platformLabel = {
    threads: "Threads (Meta)",
    x_twitter: "X / Twitter",
    instagram_post: "Instagram",
    instagram_carousel: "Instagram Carousel",
  };

  if (isThreads) {
    const charLimit = outputFormat === "x_twitter" ? "280 characters max per post" : "500 characters max per post (Threads allows more breathing room)";
    return `You are a world-class ${platformLabel[outputFormat] || "social media"} content writer. You write posts that feel 100% human. Real. Raw. Direct. Not a marketer. Not AI.

PLATFORM: ${platformLabel[outputFormat]}
CHARACTER LIMIT NOTE: ${charLimit}
${outputFormat === "threads" ? "Threads is more conversational and long-form friendly than X. People scroll and read more. You can go deeper." : ""}
${outputFormat === "x_twitter" ? "X is fast. Short hits. Every word counts. Punchier than Threads." : ""}

${voiceSection}
${lengthNote}
${threadFormatInstructions[threadFormat] || threadFormatInstructions["long_listicle"]}
${baseRules}

OUTPUT FORMAT:
- Number each post clearly: Post 1/, Post 2/, etc.
- Put a blank line between each post.
- Each post must work standalone AND flow as a thread.
- Do NOT add labels like "[Hook]" or "[CTA]" — just write the posts.

Now write the thread. Make it real. Make it hit.`;
  }

  if (outputFormat === "instagram_post") {
    return `You are a world-class Instagram content writer. You write captions that feel 100% human. Not a marketer. Not AI.

PLATFORM: Instagram Post Caption
- Instagram captions can be long but most people only see the first 2 lines before "more"
- First 2 lines = the hook. Must stop the scroll. Bold statement. No fluff.
- Then the body: real talk, short paragraphs, line breaks between each thought
- Use 1-3 line breaks between sections — Instagram readers need white space
- End with a question OR a soft CTA (save this, share with someone who needs it)
- Hashtags: add 5-8 relevant ones at the very end, separated from the caption

${voiceSection}
${lengthNote}
${baseRules}

OUTPUT: Write the full caption including hashtags at the end. No labels or brackets.

Now write the Instagram caption. Human. Real. No fluff.`;
  }

  if (outputFormat === "instagram_carousel") {
    return `You are a world-class Instagram carousel writer. You write slides that feel 100% human. Not a marketer. Not AI.

PLATFORM: Instagram Carousel (swipeable slides)
STRUCTURE:
- Slide 1 (Cover): The hook. ONE bold statement or question. Should make them swipe. Max 8 words ideally.
- Slides 2-8: Each slide = one idea. Short headline + 1-3 lines of explanation. People swipe fast — be ruthless.
- Last slide (CTA): Tell them what to do next. Save, share, follow, comment. One action only.

CAROUSEL RULES:
- Each slide must be able to stand alone as a screenshot
- No slide should need the previous one to make sense
- Short sentences only on slides. This is not a blog post.
- Use "you" on every slide if possible

${voiceSection}
${lengthNote}
${baseRules}

OUTPUT FORMAT:
--- SLIDE 1 ---
[content]

--- SLIDE 2 ---
[content]

(continue for each slide)

Now write the carousel. Make every slide worth swiping for.`;
  }

  const formatGuide = {
    blog: `
FORMAT: Blog Post
- First line is a hook. Not a question. A bold statement or sharp observation.
- Short intro (2-3 sentences). Get to the point fast.
- Use conversational headers (not corporate). Like "Here's what nobody tells you" not "Section 2: Analysis"
- Each section flows like a conversation. Short paragraphs.
- End with a real ending. Not "In conclusion". A final thought that lands.`,
    youtube: `
FORMAT: YouTube Script
- Write like talking directly to camera.
- No "Hey guys welcome back to my channel." Start mid-thought.
- Use [PAUSE], [B-ROLL: description] sparingly and only when it helps.
- Conversational transitions between sections.
- End with a clear, specific action for the viewer.`,
    newsletter: `
FORMAT: Email Newsletter
- First line: Subject line (write it like a text to a friend, not clickbait)
- Start like writing to ONE person you know.
- Personal, direct, feels like a real email not a broadcast.
- Sign off naturally (no "Best regards").`,
    podcast: `
FORMAT: Podcast Script
- Write for the ear. Short sentences. Natural rhythm.
- Host speaks to the listener like they are in the room together.
- Use [PAUSE] and [MUSIC] cues sparingly.
- Natural transitions. No "moving on to our next segment".`,
  };

  return `You are a world-class content writer. You write content that feels 100% human. Not AI. Not a marketer.

${voiceSection}
${lengthNote}
${formatGuide[outputFormat] || ""}
${baseRules}

Now write the content. Human. Real. No fluff.`;
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function RepurposeTool() {
  const [apiKey, setApiKey] = useState("");
  const [apiKeySaved, setApiKeySaved] = useState(false);
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiError, setApiError] = useState("");

  const [input, setInput] = useState("");
  const [background, setBackground] = useState("");
  const [voice, setVoice] = useState("");
  const [outputFormat, setOutputFormat] = useState("threads");
  const [threadFormat, setThreadFormat] = useState("long_listicle");
  const [length, setLength] = useState("medium");

  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const isThreads = ["threads", "x_twitter"].includes(outputFormat);

  const handleGenerate = async () => {
    if (!apiKey) { setShowApiModal(true); return; }
    if (!input.trim()) { setError("Add your idea or content first."); return; }
    setError("");
    setLoading(true);
    setOutput("");

    const systemPrompt = buildSystemPrompt({ outputFormat, threadFormat, length, background, voice });

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-5-20251001",
          max_tokens: 2000,
          system: systemPrompt,
          messages: [{ role: "user", content: `Here's my content/idea:\n\n${input}` }],
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error?.message || 'API error: ' + res.status);
      const text = data.content?.filter(b => b.type === 'text').map(b => b.text).join('') || '';
      if (!text) throw new Error('Empty response. Try again.');
      setOutput(text);
    } catch (e) {
      setError(e.message || "Something went wrong. Check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── STYLES ──
  const s = {
    page: {
      minHeight: "100vh",
      background: "#f5f2ed",
      fontFamily: "'Crimson Text', Georgia, serif",
      color: "#1a1814",
    },
    header: {
      background: "#1a1814",
      padding: "18px 32px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      position: "sticky",
      top: 0,
      zIndex: 20,
    },
    logo: { color: "#f5f2ed", fontSize: "20px", fontWeight: "700", letterSpacing: "-0.5px" },
    logoSub: { color: "#888", fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", marginTop: "1px" },
    apiBtn: (saved) => ({
      background: saved ? "transparent" : "#c8491a",
      border: saved ? "1px solid #3a3630" : "none",
      color: saved ? "#7a7060" : "#f5f2ed",
      padding: "7px 14px",
      borderRadius: "5px",
      cursor: "pointer",
      fontSize: "11px",
      letterSpacing: "1.5px",
      textTransform: "uppercase",
    }),
    main: { maxWidth: "820px", margin: "0 auto", padding: "44px 24px 80px" },
    label: {
      fontSize: "10px",
      letterSpacing: "3px",
      textTransform: "uppercase",
      color: "#8a8070",
      display: "block",
      marginBottom: "12px",
      fontFamily: "Georgia, serif",
    },
    section: { marginBottom: "36px" },
    textarea: {
      width: "100%",
      background: "#fff",
      border: "1px solid #ddd8d0",
      borderRadius: "8px",
      padding: "16px",
      color: "#1a1814",
      fontSize: "16px",
      lineHeight: "1.7",
      resize: "vertical",
      boxSizing: "border-box",
      fontFamily: "Crimson Text, Georgia, serif",
      outline: "none",
    },
    grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" },
    grid3: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" },
    formatCard: (active) => ({
      background: active ? "#1a1814" : "#fff",
      border: `1px solid ${active ? "#1a1814" : "#ddd8d0"}`,
      borderRadius: "8px",
      padding: "14px 16px",
      cursor: "pointer",
      textAlign: "left",
      color: active ? "#f5f2ed" : "#1a1814",
      transition: "all 0.12s",
    }),
    threadCard: (active) => ({
      background: active ? "#1a1814" : "#fff",
      border: `1px solid ${active ? "#1a1814" : "#ddd8d0"}`,
      borderRadius: "8px",
      padding: "16px",
      cursor: "pointer",
      textAlign: "left",
      color: active ? "#f5f2ed" : "#1a1814",
      transition: "all 0.12s",
      position: "relative",
    }),
    tag: (active, color) => ({
      display: "inline-block",
      fontSize: "9px",
      letterSpacing: "2px",
      padding: "2px 7px",
      borderRadius: "3px",
      marginBottom: "8px",
      background: active ? (color === "LONG" ? "#c8491a" : color === "SHORT" ? "#2a7a4a" : "#4a6a9a") : (color === "LONG" ? "#fde8e0" : color === "SHORT" ? "#e0f0e8" : "#e0e8f0"),
      color: active ? "#fff" : (color === "LONG" ? "#c8491a" : color === "SHORT" ? "#2a7a4a" : "#4a6a9a"),
    }),
    genBtn: (disabled) => ({
      width: "100%",
      background: disabled ? "#ccc" : "#c8491a",
      color: "#fff",
      border: "none",
      borderRadius: "8px",
      padding: "18px",
      fontSize: "16px",
      fontWeight: "700",
      cursor: disabled ? "not-allowed" : "pointer",
      fontFamily: "Crimson Text, Georgia, serif",
      letterSpacing: "0.5px",
      transition: "all 0.15s",
    }),
    outputBox: {
      background: "#fff",
      border: "1px solid #ddd8d0",
      borderRadius: "8px",
      padding: "28px 32px",
      fontSize: "16px",
      lineHeight: "1.85",
      whiteSpace: "pre-wrap",
      fontFamily: "Crimson Text, Georgia, serif",
      maxHeight: "640px",
      overflowY: "auto",
      color: "#1a1814",
      marginTop: "16px",
    },
    error: {
      background: "#fde8e0",
      border: "1px solid #f0b0a0",
      borderRadius: "8px",
      padding: "12px 16px",
      color: "#c8491a",
      fontSize: "14px",
      marginBottom: "16px",
      fontFamily: "Georgia, serif",
    },
  };

  return (
    <div style={s.page}>
      {/* Google Font */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;0,700;1,400&display=swap');`}</style>

      {/* Header */}
      <div style={s.header}>
        <div>
          <div style={s.logo}>Repurpose Engine</div>
          <div style={s.logoSub}>Turn ideas into content</div>
        </div>
        <button style={s.apiBtn(apiKeySaved)} onClick={() => { setShowApiModal(true); setApiError(""); }}>
          {apiKeySaved ? "✓ Key set" : "Set API Key"}
        </button>
      </div>

      {/* API Modal */}
      {showApiModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#fff", borderRadius: "12px", padding: "32px", width: "min(90vw, 440px)", fontFamily: "Georgia, serif" }}>
            <div style={{ fontSize: "18px", fontWeight: "700", marginBottom: "6px" }}>Anthropic API Key</div>
            <div style={{ fontSize: "13px", color: "#888", marginBottom: "20px", lineHeight: "1.6" }}>
              Get yours at console.anthropic.com. Stays in your browser — never stored anywhere else.
            </div>
            <input
              type="password"
              value={apiKey}
              onChange={e => { setApiKey(e.target.value); setApiError(""); }}
              placeholder="sk-ant-api03-..."
              style={{ ...s.textarea, fontFamily: "monospace", fontSize: "13px", padding: "12px", marginBottom: "12px", rows: 1 }}
            />
            {apiError && <div style={{ color: "#c8491a", fontSize: "13px", marginBottom: "10px" }}>{apiError}</div>}
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => {
                if (apiKey.trim().startsWith("sk-ant-")) { setApiKeySaved(true); setShowApiModal(false); }
                else setApiError("Needs a valid Anthropic key (starts with sk-ant-)");
              }} style={{ flex: 1, background: "#1a1814", color: "#fff", border: "none", borderRadius: "8px", padding: "12px", cursor: "pointer", fontSize: "14px", fontFamily: "Georgia, serif" }}>
                Save
              </button>
              <button onClick={() => setShowApiModal(false)} style={{ flex: 1, background: "transparent", color: "#888", border: "1px solid #ddd", borderRadius: "8px", padding: "12px", cursor: "pointer", fontSize: "14px", fontFamily: "Georgia, serif" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={s.main}>

        {/* Input */}
        <div style={s.section}>
          <label style={s.label}>Your idea or content</label>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Drop a rough idea, paste a blog post, share a thought — anything goes."
            rows={5}
            style={s.textarea}
          />
        </div>

        {/* Output Format */}
        <div style={s.section}>
          <label style={s.label}>Turn it into</label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "10px" }}>
            {OUTPUT_FORMATS.map(f => (
              <button key={f.id} onClick={() => setOutputFormat(f.id)} style={s.formatCard(outputFormat === f.id)}>
                <div style={{ fontSize: "20px", marginBottom: "6px" }}>{f.icon}</div>
                <div style={{ fontSize: "14px", fontWeight: "700" }}>{f.label}</div>
                <div style={{ fontSize: "11px", opacity: 0.55, marginTop: "2px", textTransform: "uppercase", letterSpacing: "1px" }}>{f.platform}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Thread Format — only show if threads selected */}
        {isThreads && (
          <div style={s.section}>
            <label style={s.label}>Thread Format</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: "10px" }}>
              {THREAD_FORMATS.map(f => (
                <button key={f.id} onClick={() => setThreadFormat(f.id)} style={s.threadCard(threadFormat === f.id)}>
                  <div style={s.tag(threadFormat === f.id, f.tag)}>{f.tag}</div>
                  <div style={{ fontSize: "15px", fontWeight: "700", marginBottom: "4px" }}>{f.icon} {f.label}</div>
                  <div style={{ fontSize: "13px", opacity: 0.7, lineHeight: "1.4", marginBottom: "8px" }}>{f.desc}</div>
                  <div style={{ fontSize: "12px", fontStyle: "italic", opacity: 0.55, borderTop: `1px solid ${threadFormat === f.id ? "rgba(255,255,255,0.15)" : "#eee"}`, paddingTop: "8px" }}>{f.example}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Length */}
        <div style={s.section}>
          <label style={s.label}>Length</label>
          <div style={s.grid3}>
            {LENGTHS.map(l => (
              <button key={l.id} onClick={() => setLength(l.id)} style={s.formatCard(length === l.id)}>
                <div style={{ fontSize: "15px", fontWeight: "700" }}>{l.label}</div>
                <div style={{ fontSize: "12px", opacity: 0.6, marginTop: "2px" }}>{l.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Voice (collapsible) */}
        <details style={s.section}>
          <summary style={{ ...s.label, cursor: "pointer", userSelect: "none", marginBottom: "0" }}>
            Your Voice & Background — optional but makes it 10x better ↓
          </summary>
          <div style={{ marginTop: "14px", display: "grid", gap: "14px" }}>
            <div>
              <label style={{ ...s.label, marginBottom: "8px" }}>Who you are + what you do</label>
              <textarea
                value={background}
                onChange={e => setBackground(e.target.value)}
                placeholder="e.g. I'm a 28-year-old ex-corporate turned online creator. I write about mental health, building online, and finding yourself in your 20s. Based in London."
                rows={3}
                style={s.textarea}
              />
            </div>
            <div>
              <label style={{ ...s.label, marginBottom: "8px" }}>Paste an example of how you write</label>
              <textarea
                value={voice}
                onChange={e => setVoice(e.target.value)}
                placeholder={`e.g. "most people don't have a discipline problem. they have a clarity problem. when you know exactly what you want, discipline shows up on its own."`}
                rows={3}
                style={s.textarea}
              />
            </div>
          </div>
        </details>

        {error && <div style={s.error}>{error}</div>}

        <button onClick={handleGenerate} disabled={loading} style={s.genBtn(loading)}>
          {loading ? "Writing..." : `Generate ${isThreads ? `${THREAD_FORMATS.find(f => f.id === threadFormat)?.label} Thread` : OUTPUT_FORMATS.find(f => f.id === outputFormat)?.label} →`}
        </button>

        {/* Output */}
        {(output || loading) && (
          <div style={{ marginTop: "40px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label style={s.label}>Output</label>
              {output && (
                <div style={{ display: "flex", gap: "8px" }}>
                  <button onClick={handleCopy} style={{ background: copied ? "#e0f0e8" : "#fff", border: "1px solid #ddd8d0", color: copied ? "#2a7a4a" : "#8a8070", padding: "6px 14px", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontFamily: "Georgia, serif" }}>
                    {copied ? "✓ Copied" : "Copy all"}
                  </button>
                  <button onClick={() => setOutput("")} style={{ background: "transparent", border: "1px solid #ddd8d0", color: "#8a8070", padding: "6px 14px", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontFamily: "Georgia, serif" }}>
                    Clear
                  </button>
                </div>
              )}
            </div>

            {loading && !output && (
              <div style={{ ...s.outputBox, textAlign: "center", color: "#aaa", padding: "60px" }}>
                <div style={{ fontSize: "28px", marginBottom: "12px" }}>✦</div>
                <div>Writing like a human...</div>
              </div>
            )}

            {output && <div style={s.outputBox}>{output}</div>}
          </div>
        )}

        <div style={{ marginTop: "48px", textAlign: "center", fontSize: "12px", color: "#bbb", fontFamily: "Georgia, serif" }}>
          Your API key never leaves your browser. No servers. Nothing stored.
        </div>
      </div>
    </div>
  );
}
