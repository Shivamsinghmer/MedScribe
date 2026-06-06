# MedScribe — 3-Minute Demo Video Script

> Screen recording + voiceover. Talk conversationally, don't read verbatim. Replace `[YOUR NAME]`.
> Increase editor/terminal font size, close notifications, 1080p minimum.

---

## 5 YouTube Title Options

1. I taught an AI to write medical notes like a specific doctor
2. This AI scribe learns how each doctor writes — here's how
3. Per-user AI personalization without fine-tuning (using agent memory)
4. My medical AI started prescribing in TDS and Hinglish on its own
5. Building an AI scribe that remembers how you work

---

## Script

### 1. Quick intro — 30 sec
**On screen:** MedScribe landing page (`/`), then the doctor dashboard (`/dashboard`).

> "Hi, I'm [YOUR NAME]. This is MedScribe — a voice scribe for doctors. A doctor just talks to their patient, and it writes a structured clinical note: symptoms, exam, assessment, plan, and the prescription. No typing. What I want to show you isn't the transcription, though — it's that this thing learns how each individual doctor writes, and it does it without fine-tuning anything."

### 2. Show the problem — 30 sec
**On screen:** Open `src/lib/prompts.js`, highlight `SOAP_SYSTEM_PROMPT`.

> "Here's the problem I started with. One system prompt, one house style. So every doctor got the exact same note — same length, same drug notation, same phrasing. A pediatrician and a cardiologist document completely differently, and my scribe flattened all of that into one voice. Doctors kept saying: 'this is close, but it doesn't sound like me.'"

### 3. Live demo — 2 min
**On screen:** Start a new session from the dashboard → `/session/:id`.

> "So let me run a real consultation. I hit the mic and talk through a case."

**Action:** Record ~15 seconds of a sample consultation, then stop. SOAP note + prescription appear.

> "There's the note. Now here's the interesting part — what happens behind that 'stop' button."

**On screen:** Open `src/lib/hindsight.js`. Scroll to `recallDoctorMemory`.

> "Before the model writes anything, I ask Hindsight — that's the open-source agent memory layer — what it already knows about this doctor's style. Notice the query is just natural language: writing style, drug notation, follow-up intervals. Hindsight does the relevance work. And it's wrapped so if memory's ever down, it returns an empty list and we just fall back to the generic note. Memory never blocks a clinical note."

**On screen:** Open `src/lib/prompts.js`, show `buildPersonalizedPrompt` — the `DOCTOR PREFERENCES` block.

> "Those recalled memories get injected right here, as a preferences block in the prompt. And this last line matters — apply them subtly, but if the transcript contradicts a preference, follow the transcript. Memory is a prior, not a law."

**On screen:** Back to `hindsight.js`, show `retainSessionPatterns`.

> "Then after the note is generated, I summarize the session — in plain prose, not a struct — and hand it to Hindsight to remember. I deliberately store natural language and let Hindsight's extraction decide what's worth keeping, so it picks up patterns I never explicitly coded."

**On screen (the payoff):** Show two notes side by side — a day-one generic note vs. a note after several sessions.

> "And this is the before-and-after. Day one: 'Advise rest, paracetamol three times daily, follow up if needed.' After about ten sessions with a doctor who writes terse plans and uses standard abbreviations: 'Symptomatic care. Review after 3 days. Paracetamol 500 TDS.' I never told it to write short plans or use TDS. It watched, Hindsight remembered, and the next note bent toward that doctor's style."

### 4. One key takeaway — 30 sec
**On screen:** The `recall → inject → generate → retain` flow in `src/app/api/structure/route.js`.

> "Here's what surprised me: I went in expecting to extract structured preferences myself. Storing plain prose and letting the memory layer decide what mattered worked better — it surfaced patterns I'd never have thought to capture. The whole personalization mechanism is just two function calls bracketing one LLM request: recall before, retain after. Personalization turned out to be a memory problem, not a training problem. Thanks for watching."

---

## Thumbnail prompt (for Google Nano Banana, 16:9)

> Attach a photo of one or more team members, then use:

"Generate a viral 16:9 YouTube thumbnail for a video about an AI medical scribe that learns each doctor's writing style. Show a confident developer (use the attached photo) on one side, and on the other a glowing 'AI memory' / brain-network visual connecting to a clinical note. Bold large text reading 'AI THAT LEARNS HOW YOU WORK'. High contrast, punchy colors, attention-grabbing, the kind of thumbnail someone scrolling would want to click."
