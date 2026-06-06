# MedScribe — Ideal Demo Script

> A 90-second live consultation in Hinglish, designed to showcase every feature of MedScribe in a 2-minute demo with setup time.

| | |
|---|---|
| **Duration** | ~90 seconds spoken |
| **Language** | Hindi + English (Hinglish) — natural code-switching |
| **Setting** | General OPD |
| **Case** | Chest pain · suspected unstable angina |

## Legend

| Tag | Meaning |
|---|---|
| `STT` | Whisper transcribes this line |
| `SOAP` | Extracted into the structured SOAP note |
| `Rx` | Captured into the prescription table |
| `DEMO` | Pause here — point to the screen and say "watch this" |

---

## Phase 1 — Opening & Chief Complaint

> **🎬 Setup:** Doctor hits *Record*. Whisper starts transcribing. Both screens show text appearing live.

**Doctor:** *Aiye, baith jaiye. So Ramesh ji, aaj kya takleef hai aapko?*  `STT`

**Patient:** *Doctor saab, chest mein bahut dard ho raha hai. Do din se hai.*  `STT` `SOAP`

**Doctor:** *Kahan pe dard hai — left side, right side, ya beech mein?*  `SOAP`

**Patient:** *Left side mein zyada hai. Aur jab main walk karta hun toh aur badhta hai. Rest pe thoda better ho jaata hai.*  `STT` `SOAP` `DEMO`

> 💡 **Demo moment** — point to the patient screen. Show the live transcript updating in real time as the patient speaks.

---

## Phase 2 — History Taking

**Doctor:** *Koi radiation hai — matlab arm mein ya shoulder mein jaata hai dard?*

**Patient:** *Nahi, sirf yahan tak hai.* [points to chest] *Aur ek baar sweating bhi hui thi raat ko.*  `SOAP`

**Doctor:** *Koi purani bimari hai? BP, sugar, ya dil ki koi problem?*

**Patient:** *Haan, BP ki problem hai. Amlodipine leta hun, 5mg. Baaki kuch nahi.*  `SOAP` `Rx`

---

## Phase 3 — Examination Findings

**Doctor:** *Okay, main check karta hun. BP is 148 over 92. Pulse 84, regular. SpO2 98% on room air. Bukhar nahi hai.*  `STT` `SOAP` `DEMO`

> 💡 **Demo moment** — doctor reads the vitals aloud. Show the SOAP "Objective" field auto-populating with structured vitals as soon as the session ends.

**Doctor:** *Chest auscultation — saaf hai, koi murmur nahi. Abdomen soft.*  `SOAP`

---

## Phase 4 — Assessment & Plan

**Doctor:** *Ramesh ji, yeh symptoms thode serious hain. I'm suspecting unstable angina, we need to rule out ACS. ECG aur Troponin I karna padega abhi.*  `SOAP`

**Patient:** *Theek hai doctor saab. Koi injection wagera toh nahi?*

**Doctor:** *Abhi main Aspirin 325mg stat de raha hun — ek baar ki dose. Aur Sorbitrate 5mg SOS rakhna apne paas, agar dard zyada ho toh tongue ke neeche rakhna. Continue your Amlodipine as before. Aur aaj admit karna padega, cardiology referral bhi.*  `Rx` `DEMO`

> 💡 **Demo moment** — hit *End Session*. Watch the SOAP note and the 3 prescription line items (Aspirin, Sorbitrate, Amlodipine) auto-populate. Edit one field live to show inline editing.

**Patient:** *Theek hai. Koi tension nahi na?*

**Doctor:** *Tension mat lijiye, hum dekh rahe hain. Bas aaj rest kijiye aur investigation karwa lijiye.*  `DEMO`

> 💡 **Final demo moment** — switch to the patient screen. Show the plain-language summary: *"Your doctor suspects a heart condition called angina and wants to run some tests to be sure. You've been given aspirin and will stay for monitoring."*

---

## What MedScribe Extracts from This Script

### SOAP — Subjective
- **CC:** Left-sided chest pain × 2 days
- **Character:** Exertional, relieved by rest, nocturnal sweating
- **Radiation:** None
- **PMH:** HTN on Amlodipine

### SOAP — Objective
- **BP:** 148/92 mmHg
- **Pulse:** 84 bpm, regular
- **SpO₂:** 98% on room air
- **Temp:** Afebrile
- **Chest:** Clear, no murmur
- **Abdomen:** Soft

### SOAP — Assessment
- Unstable angina — r/o ACS
- Hypertension, uncontrolled

### SOAP — Plan
- ECG stat
- Troponin I
- Cardiology referral
- Admit for observation

### Prescription — 3 items extracted

| Medicine | Dose | Frequency | Duration | Notes |
|---|---|---|---|---|
| Aspirin | 325 mg | Stat | 1 dose | Oral — loading dose |
| Sorbitrate | 5 mg | SOS | 7 days | Sublingual — PRN chest pain |
| Amlodipine | 5 mg | OD morning | Continue | As before for HTN |

---

## Why This Script Works for the Demo

1. **Hindi-English mixing is deliberate.** This is exactly how real doctors and patients speak in India, and it's the core proof point for Whisper's multilingual capability. Don't clean it up or translate it to full English for the demo — the code-switching is the feature.

2. **Four built-in demo moments, each one a natural pause** where you switch attention to the screen and say *"watch this."* The biggest is when the doctor reads the vitals aloud — judges lean in, because the numbers auto-populate into the structured SOAP note without any typing.

3. **The prescription line is crafted carefully.** The doctor mentions three distinct drugs with doses and instructions in one natural sentence. When those three rows appear in the Rx table after *End Session*, it looks like magic.

4. **Patient summary is the closer.** After ending the session, the patient screen shows a plain-language summary of what the doctor just said. For a non-technical audience, this is the moment the value of MedScribe clicks.

---

## How the SOAP Pipeline Works

1. **Transcription** — Whisper large-v3 converts the live conversation audio into Hinglish text in real time.
2. **Structured extraction** — once the doctor ends the session, the full transcript is passed to the LLM (`/api/structure`) which extracts:
   - `S` — Subjective (chief complaint, history, PMH)
   - `O` — Objective (vitals, examination findings)
   - `A` — Assessment (diagnosis, differentials)
   - `P` — Plan (investigations, referrals, lifestyle)
3. **Inline editing** — the doctor can edit any field directly in the session view before saving. Nothing is final until the doctor hits *Save*.
4. **Persistence** — the visit is saved to the patient's record with a complete timeline, prescription list, and downloadable PDF.

> 💡 **Practice tip:** Print this script and rehearse twice with someone playing the patient. The naturalness of delivery matters more than technical perfection on demo day.
