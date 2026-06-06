import mongoose from "mongoose";
import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);

const MONGODB_URI = process.env.MONGODB_URI;
const CLERK_SECRET_KEY = process.env.CLERK_SECRET_KEY;
if (!MONGODB_URI) {
  console.error("MONGODB_URI is not set. Run with: npm run seed");
  process.exit(1);
}

// Match the app's connection logic in src/lib/db/mongoose.js: when the URI
// has no database in the path, default to "medscribe" (not Mongoose's "test").
const _seedUri = new URL(MONGODB_URI);
const _seedDb = _seedUri.pathname.replace(/^\//, "").split("?")[0].split("/")[0];
if (!_seedDb) _seedUri.pathname = "/medscribe";
const MONGODB_URI_RESOLVED = _seedUri.toString();

const REAL_ACCOUNTS = {
  doctor: { email: "shivamsinghmer0211@gmail.com", name: "Shivam" },
  patient: { email: "hydrag212@gmail.com", name: "Sheild Gaming" },
};

async function findClerkUserByEmail(email) {
  if (!CLERK_SECRET_KEY) return null;
  const target = email.toLowerCase();
  const res = await fetch("https://api.clerk.com/v1/users?limit=100", {
    headers: { Authorization: `Bearer ${CLERK_SECRET_KEY}` },
  });
  if (!res.ok) {
    console.warn(`Clerk API ${res.status}: ${await res.text()}`);
    return null;
  }
  const users = await res.json();
  return (
    users.find((u) =>
      (u.email_addresses || []).some(
        (e) => e.email_address?.toLowerCase() === target
      )
    ) || null
  );
}

const { Schema, model, models } = mongoose;

const UserSchema = new Schema(
  {
    clerkId: { type: String, required: true, unique: true },
    role: { type: String, enum: ["doctor", "patient"], required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    specialization: String,
    registrationNumber: String,
    dateOfBirth: Date,
    bloodGroup: String,
    allergies: [String],
  },
  { timestamps: true }
);

const PrescriptionItemSchema = new Schema({
  drug: String,
  dose: String,
  frequency: String,
  duration: String,
  notes: String,
});

const VisitSchema = new Schema(
  {
    sessionId: { type: String, required: true, unique: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    patientId: { type: Schema.Types.ObjectId, ref: "User" },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ["live", "completed"], default: "live" },
    rawTranscript: { type: String, default: "" },
    soap: {
      subjective: {
        chiefComplaint: { type: String, default: "" },
        history: { type: String, default: "" },
      },
      objective: {
        vitals: { type: String, default: "" },
        examination: { type: String, default: "" },
      },
      assessment: { type: String, default: "" },
      plan: { type: String, default: "" },
    },
    prescriptions: [PrescriptionItemSchema],
  },
  { timestamps: true }
);

const PrescriptionSchema = new Schema(
  {
    patientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    visitId: { type: Schema.Types.ObjectId, ref: "Visit" },
    imageUrl: { type: String, required: true },
    doctorName: String,
    extractedMeds: [
      {
        drug: String,
        dose: String,
        frequency: String,
        duration: String,
      },
    ],
    rawOcrText: { type: String, default: "" },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const User = models.User || model("User", UserSchema);
const Visit = models.Visit || model("Visit", VisitSchema);
const Prescription =
  models.Prescription || model("Prescription", PrescriptionSchema);

const DOCTORS = [
  {
    clerkId: "seed_doctor_anita",
    role: "doctor",
    name: "Dr. Anita Sharma",
    email: "anita.sharma@medscribe.in",
    phone: "+91 98101 23456",
    specialization: "General Physician",
    registrationNumber: "MCI/2014/DEL/4521",
  },
  {
    clerkId: "seed_doctor_rohit",
    role: "doctor",
    name: "Dr. Rohit Verma",
    email: "rohit.verma@medscribe.in",
    phone: "+91 99209 88712",
    specialization: "Cardiologist",
    registrationNumber: "MCI/2010/MUM/1183",
  },
];

const PATIENTS = [
  {
    clerkId: "seed_patient_rahul",
    role: "patient",
    name: "Rahul Mehta",
    email: "rahul.mehta@example.com",
    phone: "+91 98765 43210",
    dateOfBirth: new Date("1990-04-12"),
    bloodGroup: "B+",
    allergies: ["Penicillin"],
  },
  {
    clerkId: "seed_patient_priya",
    role: "patient",
    name: "Priya Nair",
    email: "priya.nair@example.com",
    phone: "+91 99876 12340",
    dateOfBirth: new Date("1985-11-03"),
    bloodGroup: "O+",
    allergies: [],
  },
  {
    clerkId: "seed_patient_aman",
    role: "patient",
    name: "Aman Khan",
    email: "aman.khan@example.com",
    phone: "+91 91234 56789",
    dateOfBirth: new Date("2001-07-22"),
    bloodGroup: "A+",
    allergies: ["Dust", "Pollen"],
  },
  {
    clerkId: "seed_patient_sneha",
    role: "patient",
    name: "Sneha Iyer",
    email: "sneha.iyer@example.com",
    phone: "+91 90909 80808",
    dateOfBirth: new Date("1978-02-18"),
    bloodGroup: "AB-",
    allergies: ["Sulfa drugs"],
  },
];

function soapFor({ chief, history, vitals, exam, assessment, plan }) {
  return {
    subjective: { chiefComplaint: chief, history },
    objective: { vitals, examination: exam },
    assessment,
    plan,
  };
}

const VISITS = [
  {
    sessionId: "seed_sess_shivam_rahul_1",
    doctorClerkId: "real_doctor",
    patientClerkId: "seed_patient_rahul",
    daysAgo: 2,
    transcript:
      "Doctor: Good morning Rahul, what brings you in today? Patient: Doctor ji, pichle teen din se mujhe tez bukhar aur khaansi ho rahi hai. Throat bhi kharab hai. Doctor: Any chills or body ache? Patient: Haan, joint pain bhi hai aur subah subah chest mein halka tightness. Doctor: Let me check your vitals. BP 118/76, pulse 92, temperature 101.2, SpO2 98. Throat congested, no wheezing. Patient: Kya ye viral hai? Doctor: Looks like an upper respiratory tract infection, likely viral. Plenty of fluids, rest, and these medicines for five days. Come back if fever crosses 102 or breathing trouble starts.",
    soap: soapFor({
      chief: "Fever, cough and sore throat for 3 days",
      history:
        "Acute onset fever (max 101.2 F) with productive cough, sore throat and generalized body ache. No past history of asthma or recurrent infections.",
      vitals: "BP 118/76, PR 92/min, Temp 101.2 F, SpO2 98% on room air",
      exam: "Throat congested, no exudates. Chest clear, no wheeze/crepts. No pallor, no lymphadenopathy.",
      assessment: "Upper respiratory tract infection, likely viral etiology",
      plan: "Symptomatic management with antipyretic, antihistamine and cough suppressant. Hydration and rest. Review after 5 days or earlier if symptoms worsen.",
    }),
    meds: [
      { drug: "Paracetamol 500mg", dose: "1 tab", frequency: "TDS", duration: "5 days", notes: "After food" },
      { drug: "Cetirizine 10mg", dose: "1 tab", frequency: "OD (night)", duration: "5 days" },
      { drug: "Ambroxol + Guaifenesin syrup", dose: "10 ml", frequency: "TDS", duration: "5 days" },
    ],
  },
  {
    sessionId: "seed_sess_shivam_priya_1",
    doctorClerkId: "real_doctor",
    patientClerkId: "seed_patient_priya",
    daysAgo: 7,
    transcript:
      "Doctor: Priya, aapki last report kya kehti hai? Patient: HbA1c 7.8 aaaya hai doctor, BP medicine bhi chal rahi hai. Doctor: Aaj BP 132/84, weight 68 kg. Koi chakkar ya thakaan? Patient: Shaam ko thoda thakaan mehsoos hoti hai. Doctor: Metformin ki dose badhate hain aur ek SGLT2 add karte hain. Diet chart follow karein aur 6 hafte mein复查.",
    soap: soapFor({
      chief: "Follow-up for type 2 diabetes mellitus and hypertension",
      history:
        "Known T2DM (8 years) on Metformin 1000mg BD and Telmisartan 40mg OD. Reports poor dietary compliance. HbA1c 7.8 (was 8.2 three months back).",
      vitals: "BP 132/84, PR 78/min, Weight 68 kg, BMI 26.4",
      exam: "No diabetic foot changes. CVS S1S2 normal. No edema.",
      assessment: "Type 2 DM - suboptimal control; Hypertension - controlled",
      plan: "Add Empagliflozin 10mg OD. Continue Metformin and Telmisartan. Reinforce diet. Recheck HbA1c and BP after 6 weeks.",
    }),
    meds: [
      { drug: "Metformin 1000mg", dose: "1 tab", frequency: "BD", duration: "Ongoing", notes: "After meals" },
      { drug: "Empagliflozin 10mg", dose: "1 tab", frequency: "OD (morning)", duration: "Ongoing" },
      { drug: "Telmisartan 40mg", dose: "1 tab", frequency: "OD", duration: "Ongoing" },
    ],
  },
  {
    sessionId: "seed_sess_shivam_aman_1",
    doctorClerkId: "real_doctor",
    patientClerkId: "seed_patient_aman",
    daysAgo: 1,
    transcript:
      "Doctor: Aman, chest pain kab se hai? Patient: Pichle 2 hafte se exercise ke time chest mein heaviness, 5-10 minute mein theek ho jaata hai. Doctor: Any sweating or radiation to left arm? Patient: Kabhi kabhi left arm mein halka tingling. Doctor: ECG normal at rest, but I want a TMT and echo. BP 126/82, BMI thoda high hai. Patient: Kya ye serious hai? Doctor: Could be angina. Tests karte hain, tab tak avoid heavy exercise, low salt diet.",
    soap: soapFor({
      chief: "Exertional chest heaviness with left arm tingling for 2 weeks",
      history:
        "Young adult, sedentary lifestyle, occasional smoker. Symptoms reproducible on exertion (running, climbing stairs), relieved within 5-10 min of rest. No syncope, no palpitations.",
      vitals: "BP 126/82, PR 74/min, BMI 27.1",
      exam: "CVS S1S2 normal, no murmurs. Lungs clear. No peripheral edema.",
      assessment: "Suspected stable angina - needs workup to rule out CAD",
      plan: "Treadmill test (TMT) and 2D Echo within 3 days. Aspirin 75mg OD stat. Lifestyle counselling - smoking cessation, regular brisk walk 30 min/day. Cardiology review with reports.",
    }),
    meds: [
      { drug: "Aspirin 75mg (Ecosprin)", dose: "1 tab", frequency: "OD (after dinner)", duration: "Until review" },
      { drug: "Atorvastatin 10mg", dose: "1 tab", frequency: "OD (night)", duration: "Ongoing" },
    ],
  },
  {
    sessionId: "seed_sess_shivam_sneha_1",
    doctorClerkId: "real_doctor",
    patientClerkId: "seed_patient_sneha",
    daysAgo: 14,
    transcript:
      "Doctor: Sneha ji, BP readings kaise hain ghar pe? Patient: Subah 140/90 ke aas paas, raat ko thoda kam. Doctor: Aaj 138/88 hai. Current dose se control nahi ho raha. Amlodipine 5mg add karte hain. Salt restricted diet. Review 4 weeks.",
    soap: soapFor({
      chief: "Follow-up for essential hypertension - inadequate control",
      history:
        "Hypertension diagnosed 3 years back. On Telmisartan 40mg OD. Home BP log shows average 142/92. No chest pain, no pedal edema, no visual symptoms.",
      vitals: "BP 138/88, HR 76/min, BMI 24.8",
      exam: "No carotid bruit. Fundus normal. Heart sounds normal. No renal bruit.",
      assessment: "Essential hypertension - uncontrolled on monotherapy",
      plan: "Add Amlodipine 5mg OD. Continue Telmisartan. Low salt diet (<5g/day). Reassess in 4 weeks. Basic metabolic panel in 3 months.",
    }),
    meds: [
      { drug: "Telmisartan 40mg", dose: "1 tab", frequency: "OD", duration: "Ongoing" },
      { drug: "Amlodipine 5mg", dose: "1 tab", frequency: "OD (morning)", duration: "Ongoing" },
    ],
  },
  {
    sessionId: "seed_sess_anita_hydra_1",
    doctorClerkId: "seed_doctor_anita",
    patientClerkId: "real_patient",
    daysAgo: 5,
    transcript:
      "Doctor: Hydra ji, regular check-up ke liye aaye hain. Koi naya complaint? Patient: Doctor, pichle ek hafte se subah uthne ke baad thoda chakkar aata hai aur kabhi kabhi sir mein dard. Doctor: Let me check your vitals. BP 118/76, pulse 70, sugar 96 fasting. Any vision changes? Patient: Nahi. Doctor: Probably postural. Continue iron supplement jo maine last time diya tha. Adequate hydration. Ek eye check-up bhi karwa lo.",
    soap: soapFor({
      chief: "Routine follow-up with morning dizziness and occasional headache",
      history:
        "Known case of iron-deficiency anaemia on oral iron supplementation (last 3 months). Reports mild dizziness on waking, no syncope, no focal neurological symptoms.",
      vitals: "BP 118/76, HR 70/min, RBS 96 mg/dL",
      exam: "Pallor present. No icterus, no lymphadenopathy. CVS normal. CNS grossly intact.",
      assessment: "Iron deficiency anaemia - improving on therapy; Postural dizziness",
      plan: "Continue oral iron for 2 more months. Increase fluid intake. Ophthalmology referral for refractive check. Recheck CBC in 6 weeks.",
    }),
    meds: [
      { drug: "Iron + Folic acid (Ferrous sulphate 200mg + Folic acid 500mcg)", dose: "1 tab", frequency: "OD (empty stomach)", duration: "2 months" },
      { drug: "Vitamin C 500mg", dose: "1 tab", frequency: "OD", duration: "2 months", notes: "To improve iron absorption" },
    ],
  },
  {
    sessionId: "seed_sess_rohit_hydra_1",
    doctorClerkId: "seed_doctor_rohit",
    patientClerkId: "real_patient",
    daysAgo: 30,
    transcript:
      "Doctor: Hydra ji, cardiac evaluation ke liye aaye hain. Koi chest discomfort? Patient: Doctor, kabhi kabhi stress ke time heartbeat badhta hai aur halka chest tight hota hai. Doctor: BP 122/80, pulse 78, ECG normal. Echo bhi normal aaya. Patient: Kya ye heart disease hai? Doctor: Nahi, ye likely anxiety-related. Regular exercise, breathing exercises, caffeine kam karein. Holter test karte hain just to be sure.",
    soap: soapFor({
      chief: "Episodic palpitations and chest tightness during stress",
      history:
        "Young adult, software professional, high-stress job. Episodes of awareness of heartbeat, mild non-radiating chest tightness lasting 2-3 minutes, usually during work stress. No syncope, no sweating, no SOB at rest.",
      vitals: "BP 122/80, HR 78/min, BMI 23.4",
      exam: "CVS S1S2 normal, no murmurs. Lungs clear. No signs of hyperthyroidism.",
      assessment: "Likely stress/anxiety-related palpitations; No structural heart disease on echo",
      plan: "24-hour Holter monitoring. Lifestyle modification - regular aerobic exercise, deep breathing, limit caffeine. Reassess with Holter report. Consider beta-blocker only if symptoms persist.",
    }),
    meds: [
      { drug: "Propranolol 10mg", dose: "1 tab", frequency: "SOS (when palpitations)", duration: "PRN", notes: "Max 3/day, do not exceed" },
    ],
  },
];

const PRESCRIPTION_IMAGES = [
  {
    patientClerkId: "seed_patient_rahul",
    imageUrl: "/pre1.jpg",
    doctorName: "Dr. Shivam (you)",
    rawOcrText:
      "Tab Paracetamol 500mg - 1 tab TDS x 5 days (after food) | Tab Cetirizine 10mg - 1 tab OD night x 5 days | Syp Ambroxol + Guaifenesin - 10ml TDS x 5 days",
    extractedMeds: [
      { drug: "Paracetamol 500mg", dose: "1 tab", frequency: "TDS", duration: "5 days" },
      { drug: "Cetirizine 10mg", dose: "1 tab", frequency: "OD night", duration: "5 days" },
      { drug: "Ambroxol + Guaifenesin syrup", dose: "10 ml", frequency: "TDS", duration: "5 days" },
    ],
  },
  {
    patientClerkId: "seed_patient_priya",
    imageUrl: "/pre2.jpeg",
    doctorName: "Dr. Shivam (you)",
    rawOcrText:
      "Tab Metformin 1000mg - 1 tab BD (after meals) | Tab Empagliflozin 10mg - 1 tab OD morning | Tab Telmisartan 40mg - 1 tab OD | Review after 6 weeks with HbA1c",
    extractedMeds: [
      { drug: "Metformin 1000mg", dose: "1 tab", frequency: "BD", duration: "Ongoing" },
      { drug: "Empagliflozin 10mg", dose: "1 tab", frequency: "OD morning", duration: "Ongoing" },
      { drug: "Telmisartan 40mg", dose: "1 tab", frequency: "OD", duration: "Ongoing" },
    ],
  },
];

async function upsertUser(data) {
  return User.findOneAndUpdate({ clerkId: data.clerkId }, data, {
    upsert: true,
    returnDocument: "after",
    setDefaultsOnInsert: true,
  });
}

async function main() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGODB_URI_RESOLVED, { serverSelectionTimeoutMS: 10000 });
  console.log("Connected.");

  // Enforce unique index on clerkId (may not have been created at collection
  // build time, allowing the setup route and previous seed runs to create
  // duplicate User records with the same clerkId).
  await User.collection.createIndex({ clerkId: 1 }, { unique: true });

  // Dedupe by clerkId: keep the record referenced by the most visits
  // (fallback: most recent by _id), reassign references, then delete the rest.
  const dupGroups = await User.aggregate([
    { $group: { _id: "$clerkId", count: { $sum: 1 }, ids: { $push: "$_id" } } },
    { $match: { count: { $gt: 1 } } },
  ]).exec();

  for (const g of dupGroups) {
    const docs = await User.find({ _id: { $in: g.ids } }).lean();
    const counts = await Promise.all(
      docs.map(async (d) => ({
        doc: d,
        visitCount: await Visit.countDocuments({
          $or: [{ doctorId: d._id }, { patientId: d._id }],
        }),
      }))
    );
    counts.sort((a, b) => b.visitCount - a.visitCount);
    const keep = counts[0].doc;
    for (const other of counts.slice(1)) {
      const oldId = other.doc._id;
      await Visit.updateMany({ doctorId: oldId }, { $set: { doctorId: keep._id } });
      await Visit.updateMany({ patientId: oldId }, { $set: { patientId: keep._id } });
      await Prescription.updateMany({ patientId: oldId }, { $set: { patientId: keep._id } });
      await User.deleteOne({ _id: oldId });
      console.log(`Dedup: kept ${keep._id} (${keep.email}), removed ${oldId}`);
    }
  }

  // Upsert fake patients (will be shown to Dr. Shivam as his patients)
  for (const p of PATIENTS) {
    const u = await upsertUser(p);
    console.log(`Patient (fake): ${u.name} (${u.email})`);
  }

  // Upsert fake doctors (will be shown to patient hydra as their doctors)
  for (const d of DOCTORS) {
    const u = await upsertUser(d);
    console.log(`Doctor  (fake): ${u.name} (${u.email})`);
  }

  // Find the real Shivam doctor by email
  let shivam = await User.findOne({
    role: "doctor",
    clerkId: { $not: /^seed_/ },
  });
  if (!shivam) {
    const clerkShivam = await findClerkUserByEmail(REAL_ACCOUNTS.doctor.email);
    if (clerkShivam) {
      const fullName =
        [clerkShivam.first_name, clerkShivam.last_name].filter(Boolean).join(" ") ||
        REAL_ACCOUNTS.doctor.name;
      shivam = await upsertUser({
        clerkId: clerkShivam.id,
        role: "doctor",
        name: fullName,
        email: REAL_ACCOUNTS.doctor.email,
      });
      console.log(`Real doctor imported: ${shivam.name} (${shivam.email})`);
    } else {
      console.warn(`No Clerk user found for ${REAL_ACCOUNTS.doctor.email} - Shivam visits will be skipped.`);
    }
  } else {
    console.log(`Real doctor present: ${shivam.name} (${shivam.email})`);
  }

  // Find the real Sheild Gaming (hydra) patient by email
  let hydra = await User.findOne({
    role: "patient",
    clerkId: { $not: /^seed_/ },
  });
  if (!hydra) {
    const clerkHydra = await findClerkUserByEmail(REAL_ACCOUNTS.patient.email);
    if (clerkHydra) {
      const fullName =
        [clerkHydra.first_name, clerkHydra.last_name].filter(Boolean).join(" ") ||
        REAL_ACCOUNTS.patient.name;
      hydra = await upsertUser({
        clerkId: clerkHydra.id,
        role: "patient",
        name: fullName,
        email: REAL_ACCOUNTS.patient.email,
      });
      console.log(`Real patient imported: ${hydra.name} (${hydra.email})`);
    } else {
      console.warn(`No Clerk user found for ${REAL_ACCOUNTS.patient.email} - Hydra visits will be skipped.`);
    }
  } else {
    console.log(`Real patient present: ${hydra.name} (${hydra.email})`);
  }

  // Wipe all previous seed visits (any sessionId starting with seed_sess_)
  // and their prescriptions. Re-creating with the same doctor/patient set
  // would otherwise accumulate old sessionIds from prior runs.
  const staleSeedVisits = await Visit.find({
    sessionId: { $regex: /^seed_sess_/ },
  }).select("_id");
  if (staleSeedVisits.length) {
    await Prescription.deleteMany({
      visitId: { $in: staleSeedVisits.map((v) => v._id) },
    });
    await Visit.deleteMany({ _id: { $in: staleSeedVisits.map((v) => v._id) } });
  }

  // Wipe any prescription belonging to seed patients (visit-linked or standalone)
  const seedPatientIds = PATIENTS.map(
    (p) => `seed_patient_${p.email.split("@")[0].split(".")[0]}`
  );
  const allFakePatientDocs = await User.find({
    clerkId: { $in: seedPatientIds },
  });
  if (allFakePatientDocs.length) {
    await Prescription.deleteMany({
      patientId: { $in: allFakePatientDocs.map((p) => p._id) },
    });
  }

  // Wipe any prescription belonging to hydra (avoid dup across re-runs)
  if (hydra) {
    await Prescription.deleteMany({ patientId: hydra._id });
  }

  // Create visits
  for (const v of VISITS) {
    const doctor =
      v.doctorClerkId === "real_doctor"
        ? shivam
        : await User.findOne({ clerkId: v.doctorClerkId });

    const patient =
      v.patientClerkId === "real_patient"
        ? hydra
        : await User.findOne({ clerkId: v.patientClerkId });

    if (!doctor || !patient) {
      console.warn(`Skipping visit ${v.sessionId} - missing doctor/patient`);
      continue;
    }

    const date = new Date(Date.now() - v.daysAgo * 24 * 60 * 60 * 1000);

    const visit = await Visit.create({
      sessionId: v.sessionId,
      doctorId: doctor._id,
      patientId: patient._id,
      date,
      status: "completed",
      rawTranscript: v.transcript,
      soap: v.soap,
      prescriptions: v.meds,
    });

    await Prescription.create({
      patientId: patient._id,
      visitId: visit._id,
      imageUrl: "/pre1.jpg",
      doctorName: doctor.name,
      extractedMeds: v.meds,
      rawOcrText: v.meds
        .map(
          (m) =>
            `${m.drug} - ${m.dose} ${m.frequency} x ${m.duration}${
              m.notes ? ` (${m.notes})` : ""
            }`
        )
        .join(" | "),
      uploadedAt: date,
    });

    console.log(
      `Visit:   ${doctor.name} <-> ${patient.name} (${v.daysAgo}d ago, ${v.meds.length} meds)`
    );
  }

  // Standalone prescription images for 2 fake patients
  for (const p of PRESCRIPTION_IMAGES) {
    const patient = await User.findOne({ clerkId: p.patientClerkId });
    if (!patient) continue;
    await Prescription.create({
      patientId: patient._id,
      imageUrl: p.imageUrl,
      doctorName: p.doctorName,
      extractedMeds: p.extractedMeds,
      rawOcrText: p.rawOcrText,
      uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    });
    console.log(`Rx img:  ${p.imageUrl} -> ${patient.name}`);
  }

  const [docCount, patCount, visitCount, rxCount] = await Promise.all([
    User.countDocuments({ role: "doctor" }),
    User.countDocuments({ role: "patient" }),
    Visit.countDocuments({}),
    Prescription.countDocuments({}),
  ]);

  console.log("\nSummary:");
  console.log(`  Doctors:        ${docCount}`);
  console.log(`  Patients:       ${patCount}`);
  console.log(`  Visits (total): ${visitCount}`);
  console.log(`  Prescriptions:  ${rxCount}`);

  if (shivam) {
    const shivamPatientCount = await Visit.distinct("patientId", {
      doctorId: shivam._id,
      patientId: { $ne: null },
    });
    console.log(
      `  Dr. ${shivam.name.split(" ").pop()} sees ${shivamPatientCount.length} patient(s)`
    );
  }
  if (hydra) {
    const hydraDoctorCount = await Visit.distinct("doctorId", {
      patientId: hydra._id,
    });
    console.log(
      `  Patient ${hydra.name} has seen ${hydraDoctorCount.length} doctor(s)`
    );
  }

  await mongoose.disconnect();
  console.log("\nDone.");
}

main().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
