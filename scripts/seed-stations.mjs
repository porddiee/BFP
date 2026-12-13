import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

// Load .env.local
const envPath = path.join(projectRoot, ".env.local");
if (!fs.existsSync(envPath)) {
  console.error("Missing .env.local at", envPath);
  process.exit(1);
}
for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const idx = trimmed.indexOf("=");
  if (idx === -1) continue;
  const key = trimmed.slice(0, idx).trim();
  const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
  if (!process.env[key]) process.env[key] = val;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Minimal valid PDF generator
function buildSamplePdf(title, lines) {
  const bodyLines = [title, "", ...lines]
    .map((l) => l.replace(/[()\\]/g, ""))
    .map((l, idx) => (idx === 0 ? `(${l}) Tj T*` : `(${l}) Tj T*`))
    .join("\n");

  const stream = `BT\n/F1 12 Tf\n50 740 Td\n16 TL\n${bodyLines}\nET`;
  const objs = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
    `4 0 obj << /Length ${Buffer.byteLength(stream, "utf8")} >> stream\n${stream}\nendstream endobj\n`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, "utf8");
}

// Read real PNG image from public folder for valid image previews
const sampleImagePath = path.join(projectRoot, "public", "bfp-logo.png");
const sampleImageBuffer = fs.existsSync(sampleImagePath)
  ? fs.readFileSync(sampleImagePath)
  : Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );

const STATIONS = [
  {
    name: "BFP Dapa Fire Station",
    email: "dapa.station@bfp.gov.ph",
    password: "BfpDapa@2026!",
    district: "Siargao",
    address: "Poblacion, Dapa, Surigao del Norte (Siargao Island)",
    contact: "0917-101-1001",
    marshal: { first: "SFO4 Roberto", last: "Navarro" },
    personnel: [
      { first: "SFO1", last: "Mendoza", fullFirst: "Marco", rank: "SFO1", position: "Shift-in-Charge / Pump Operator • Shift A", contact: "0917-201-0001", email: "marco.mendoza@dapa.bfp.local" },
      { first: "FO3", last: "Villanueva", fullFirst: "Carla", rank: "FO3", position: "EMS Responder / Nurse • Shift A", contact: "0917-201-0002", email: "carla.villanueva@dapa.bfp.local" },
      { first: "FO2", last: "Reyes", fullFirst: "Daniel", rank: "FO2", position: "Lead Nozzleman • Shift B", contact: "0917-201-0003", email: "daniel.reyes@dapa.bfp.local" },
      { first: "FO1", last: "Castillo", fullFirst: "Jessa", rank: "FO1", position: "Search & Rescue / Radio Operator • Shift C", contact: "0917-201-0004", email: "jessa.castillo@dapa.bfp.local" },
    ],
    equipment: [
      { name: "Rosenbauer Pumper Engine Dapa-01", type: "Fire Truck", serial: "BFP-SDN-DAPA-01", status: "operational" },
      { name: "Dapa Water Tender Tanker", type: "Water Tanker", serial: "BFP-SDN-DAPA-02", status: "operational" },
      { name: "Siargao Coastal Rescue Van", type: "Rescue Vehicle", serial: "BFP-SDN-DAPA-03", status: "operational" },
      { name: "Bunker Gear & Helmet Set (10x)", type: "PPE Bunker Gear", serial: "PPE-DAPA-2026", status: "operational" },
      { name: "MSA SCBA Breathing Apparatus (6x)", type: "SCBA Unit", serial: "SCBA-DAPA-06", status: "operational" },
    ],
    fireIncidents: [
      {
        incident_type: "Commercial Structure Fire",
        location: "Brgy. 12 Poblacion, Dapa Public Market Area",
        severity: "high",
        status: "resolved",
        description: "Electrical short circuit at dry goods stall contained within 25 minutes by Engine Dapa-01.",
        docCategory: "spot_report",
        docName: "Dapa_Spot_Report_Market_Fire.pdf",
      },
      {
        incident_type: "Grass & Brush Fire",
        location: "Brgy. Osmena, Dapa, Siargao",
        severity: "medium",
        status: "resolved",
        description: "Dry brush fire near roadside cleared without structural damage.",
        docCategory: "final_report",
        docName: "Dapa_Final_Report_Brush_Fire.pdf",
      },
    ],
    emsIncidents: [
      {
        incident_type: "Vehicular Accident Trauma",
        location: "Dapa-General Luna National Highway, Km 2",
        severity: "high",
        status: "transferred",
        description: "Motorcycle collision; patient stabilized with C-collar and transported to Siargao District Hospital.",
        docCategory: "initial_report",
        docName: "Dapa_EMS_Initial_Report.pdf",
      },
      {
        incident_type: "Heat Exhaustion / Syncope",
        location: "Dapa Port Terminal",
        severity: "low",
        status: "resolved",
        description: "Passenger given oral hydration and vital signs monitoring; cleared on scene.",
        docCategory: "mdfi_afor",
        docName: "Dapa_EMS_AFOR_Port.pdf",
      },
    ],
  },
  {
    name: "BFP Malimono Fire Station",
    email: "malimono.station@bfp.gov.ph",
    password: "BfpMalimono@2026!",
    district: "Mainland Surigao del Norte",
    address: "Poblacion, Malimono, Surigao del Norte",
    contact: "0917-102-1002",
    marshal: { first: "SFO3 Eduardo", last: "Bautista" },
    personnel: [
      { fullFirst: "Ramon", last: "Santos", rank: "SFO1", position: "Apparatus Driver / Pump Operator • Shift A", contact: "0917-202-0001", email: "ramon.santos@malimono.bfp.local" },
      { fullFirst: "Grace", last: "Aquino", rank: "FO3", position: "Fire Safety Inspector • Shift A", contact: "0917-202-0002", email: "grace.aquino@malimono.bfp.local" },
      { fullFirst: "Kevin", last: "Soriano", rank: "FO2", position: "Lead Nozzleman • Shift B", contact: "0917-202-0003", email: "kevin.soriano@malimono.bfp.local" },
      { fullFirst: "Lorna", last: "Dizon", rank: "FO1", position: "EMS Medic • Shift C", contact: "0917-202-0004", email: "lorna.dizon@malimono.bfp.local" },
    ],
    equipment: [
      { name: "Isuzu Fire Pumper Malimono-01", type: "Fire Truck", serial: "BFP-SDN-MLM-01", status: "operational" },
      { name: "Malimono Type-1 Ambulance", type: "Ambulance", serial: "BFP-SDN-MLM-02", status: "operational" },
      { name: "Coastal Flood Rescue Skiff", type: "Rescue Vehicle", serial: "BFP-SDN-MLM-03", status: "operational" },
      { name: "Turnout PPE Bunker Suit Set (8x)", type: "PPE Bunker Gear", serial: "PPE-MLM-2026", status: "operational" },
      { name: "Drager SCBA Cylinder Pack (4x)", type: "SCBA Unit", serial: "SCBA-MLM-04", status: "maintenance" },
    ],
    fireIncidents: [
      {
        incident_type: "Residential Kitchen Fire",
        location: "Brgy. San Isidro, Malimono",
        severity: "medium",
        status: "resolved",
        description: "LPG hose leak ignited kitchen wall; extinguished using dry chemical and 1.5-inch hoseline.",
        docCategory: "spot_report",
        docName: "Malimono_Spot_Report_Kitchen.pdf",
      },
      {
        incident_type: "Electrical Post Fire",
        location: "National Highway, Brgy. Cantapoy, Malimono",
        severity: "low",
        status: "resolved",
        description: "Transformer spark secured in coordination with SURNECO line crew.",
        docCategory: "progress_report",
        docName: "Malimono_Progress_Report_Post.pdf",
      },
    ],
    emsIncidents: [
      {
        incident_type: "Hypertensive Emergency",
        location: "Brgy. Tinago, Malimono",
        severity: "medium",
        status: "transferred",
        description: "BP 190/110 stabilized and transported to Caraga Regional Hospital.",
        docCategory: "initial_report",
        docName: "Malimono_EMS_Initial.pdf",
      },
      {
        incident_type: "Minor Laceration / Fall",
        location: "Malimono Public Plaza",
        severity: "low",
        status: "resolved",
        description: "Wound dressed and bandaged on scene; patient refused hospital transport.",
        docCategory: "final_report",
        docName: "Malimono_EMS_Final.pdf",
      },
    ],
  },
  {
    name: "BFP Surigao City Fire Station",
    email: "surigao.station@bfp.gov.ph",
    password: "BfpSurigao@2026!",
    district: "Mainland Surigao del Norte",
    address: "Borromeo Street, Brgy. Washington, Surigao City",
    contact: "0917-103-1003",
    marshal: { first: "CINSP Arturo", last: "Dela Cruz" },
    personnel: [
      { fullFirst: "Victor", last: "Alvarez", rank: "SFO2", position: "Operations Chief / Shift Supervisor • Shift A", contact: "0917-203-0001", email: "victor.alvarez@surigao.bfp.local" },
      { fullFirst: "Elena", last: "Flores", rank: "FO3", position: "EMS Team Leader • Shift A", contact: "0917-203-0002", email: "elena.flores@surigao.bfp.local" },
      { fullFirst: "Jerome", last: "Pascual", rank: "FO2", position: "Special Operations / Extrication • Shift B", contact: "0917-203-0003", email: "jerome.pascual@surigao.bfp.local" },
      { fullFirst: "Tessa", last: "Mercado", rank: "FO1", position: "Fire Arson Investigator • Shift C", contact: "0917-203-0004", email: "tessa.mercado@surigao.bfp.local" },
    ],
    equipment: [
      { name: "Hino 4000L Main Pumper Engine-101", type: "Fire Truck", serial: "BFP-SDN-SRG-01", status: "operational" },
      { name: "Surigao City Water Tanker-02", type: "Water Tanker", serial: "BFP-SDN-SRG-02", status: "operational" },
      { name: "Urban Search & Rescue Truck", type: "Rescue Vehicle", serial: "BFP-SDN-SRG-03", status: "operational" },
      { name: "BFP City EMS Ambulance-01", type: "Ambulance", serial: "BFP-SDN-SRG-04", status: "operational" },
      { name: "Full Structural PPE Kit (16x)", type: "PPE Bunker Gear", serial: "PPE-SRG-2026", status: "operational" },
    ],
    fireIncidents: [
      {
        incident_type: "Residential Structure Fire",
        location: "Purok 4, Brgy. Taft, Surigao City",
        severity: "critical",
        status: "investigating",
        description: "Two-story timber-concrete residence affected; fire out at 03:40H, arson investigation ongoing.",
        docCategory: "mdfi_afor",
        docName: "Surigao_MDFI_AFOR_Taft.pdf",
      },
      {
        incident_type: "Vehicle Engine Fire",
        location: "Km. 3 National Highway, Brgy. Luna, Surigao City",
        severity: "medium",
        status: "resolved",
        description: "Delivery van engine compartment fire suppressed with foam line.",
        docCategory: "spot_report",
        docName: "Surigao_Spot_Report_Vehicle.pdf",
      },
    ],
    emsIncidents: [
      {
        incident_type: "Cardiac Arrest / CPR",
        location: "Surigao City Boulevard",
        severity: "critical",
        status: "transferred",
        description: "Bystander CPR continued by BFP EMS; AED deployed and transported to Caraga Regional Hospital.",
        docCategory: "spot_report",
        docName: "Surigao_EMS_Spot_Boulevard.pdf",
      },
      {
        incident_type: "Motorcycle Collision",
        location: "Rizal St. cor. Burgos St., Surigao City",
        severity: "medium",
        status: "resolved",
        description: "Abrasion and mild sprain treated on site; patient endorsed to family.",
        docCategory: "final_report",
        docName: "Surigao_EMS_Final_Rizal.pdf",
      },
    ],
  },
  {
    name: "BFP Placer Fire Station",
    email: "placer.station@bfp.gov.ph",
    password: "BfpPlacer@2026!",
    district: "Mainland Surigao del Norte",
    address: "Poblacion, Placer, Surigao del Norte",
    contact: "0917-104-1004",
    marshal: { first: "SFO3 Noel", last: "Ramos" },
    personnel: [
      { fullFirst: "Allan", last: "Gomez", rank: "SFO1", position: "Pump Operator • Shift A", contact: "0917-204-0001", email: "allan.gomez@placer.bfp.local" },
      { fullFirst: "Marites", last: "Velasco", rank: "FO3", position: "EMS & First Aid Lead • Shift B", contact: "0917-204-0002", email: "marites.velasco@placer.bfp.local" },
      { fullFirst: "Bryan", last: "Tan", rank: "FO2", position: "Nozzleman / Hydrant Crew • Shift B", contact: "0917-204-0003", email: "bryan.tan@placer.bfp.local" },
      { fullFirst: "Shiela", last: "Ocampo", rank: "FO1", position: "Admin & Dispatch Clerk • Shift C", contact: "0917-204-0004", email: "shiela.ocampo@placer.bfp.local" },
    ],
    equipment: [
      { name: "Placer Fire Pumper Engine-01", type: "Fire Truck", serial: "BFP-SDN-PLC-01", status: "operational" },
      { name: "Placer Auxiliary Water Tanker", type: "Water Tanker", serial: "BFP-SDN-PLC-02", status: "operational" },
      { name: "High-Angle Rescue Kit & Van", type: "Rescue Vehicle", serial: "BFP-SDN-PLC-03", status: "operational" },
      { name: "PPE Bunker Gear & Boots (8x)", type: "PPE Bunker Gear", serial: "PPE-PLC-2026", status: "operational" },
      { name: "SCBA Air Cylinder Set (4x)", type: "SCBA Unit", serial: "SCBA-PLC-04", status: "operational" },
    ],
    fireIncidents: [
      {
        incident_type: "Warehouse Storage Fire",
        location: "Brgy. Bad-as, Placer, Surigao del Norte",
        severity: "high",
        status: "resolved",
        description: "Copra drying shed fire controlled before spreading to adjacent warehouse.",
        docCategory: "initial_report",
        docName: "Placer_Initial_Report_Copra.pdf",
      },
      {
        incident_type: "Rubbish Fire",
        location: "Brgy. Magsaysay, Placer",
        severity: "low",
        status: "resolved",
        description: "Unattended yard debris fire extinguished promptly.",
        docCategory: "final_report",
        docName: "Placer_Final_Report_Debris.pdf",
      },
    ],
    emsIncidents: [
      {
        incident_type: "Respiratory Distress",
        location: "Brgy. Central, Placer",
        severity: "high",
        status: "transferred",
        description: "Asthma exacerbation; oxygen via non-rebreather mask administered en route to Placer District Hospital.",
        docCategory: "progress_report",
        docName: "Placer_EMS_Progress.pdf",
      },
      {
        incident_type: "Workplace Hand Injury",
        location: "Placer Port Area",
        severity: "low",
        status: "resolved",
        description: "Bleeding controlled and sterile dressing applied.",
        docCategory: "spot_report",
        docName: "Placer_EMS_Spot.pdf",
      },
    ],
  },
  {
    name: "BFP General Luna Fire Station",
    email: "generalluna.station@bfp.gov.ph",
    password: "BfpGeneralLuna@2026!",
    district: "Siargao",
    address: "Tourism Road, Poblacion 5, General Luna, Surigao del Norte",
    contact: "0917-105-1005",
    marshal: { first: "SFO4 Dennis", last: "Villalobos" },
    personnel: [
      { fullFirst: "Paolo", last: "Cruz", rank: "SFO1", position: "Shift Commander / Driver • Shift A", contact: "0917-205-0001", email: "paolo.cruz@gl.bfp.local" },
      { fullFirst: "Katrina", last: "Bautista", rank: "FO3", position: "Tourism Safety Inspector • Shift A", contact: "0917-205-0002", email: "katrina.bautista@gl.bfp.local" },
      { fullFirst: "Leo", last: "Fernandez", rank: "FO2", position: "Water & Surf Rescue Specialist • Shift B", contact: "0917-205-0003", email: "leo.fernandez@gl.bfp.local" },
      { fullFirst: "Nica", last: "Salazar", rank: "FO1", position: "EMS Responder • Shift C", contact: "0917-205-0004", email: "nica.salazar@gl.bfp.local" },
    ],
    equipment: [
      { name: "General Luna Pumper Engine-01", type: "Fire Truck", serial: "BFP-SDN-GL-01", status: "operational" },
      { name: "Siargao Island EMS Ambulance", type: "Ambulance", serial: "BFP-SDN-GL-02", status: "operational" },
      { name: "Rapid Coastal Rescue Boat", type: "Rescue Vehicle", serial: "BFP-SDN-GL-03", status: "operational" },
      { name: "Firefighter PPE Bunker Gear (10x)", type: "PPE Bunker Gear", serial: "PPE-GL-2026", status: "operational" },
      { name: "SCBA Positive Pressure Units (5x)", type: "SCBA Unit", serial: "SCBA-GL-05", status: "operational" },
    ],
    fireIncidents: [
      {
        incident_type: "Resort Cottage Fire",
        location: "Tourism Road, Brgy. Catangnan, General Luna",
        severity: "high",
        status: "resolved",
        description: "Nipa-roofed resort unit fire extinguished rapidly with zero casualties.",
        docCategory: "mdfi_afor",
        docName: "GeneralLuna_MDFI_AFOR_Resort.pdf",
      },
      {
        incident_type: "Electrical Panel Short",
        location: "Poblacion 2, General Luna",
        severity: "medium",
        status: "resolved",
        description: "Overheated breaker panel isolated and cooled with CO2 extinguisher.",
        docCategory: "spot_report",
        docName: "GeneralLuna_Spot_Panel.pdf",
      },
    ],
    emsIncidents: [
      {
        incident_type: "Near-Drowning Rescue",
        location: "Cloud 9 Surfing Area, General Luna",
        severity: "high",
        status: "transferred",
        description: "Surfer rescued from rip current, oxygen administered, transported to Dapa District Hospital.",
        docCategory: "spot_report",
        docName: "GeneralLuna_EMS_Cloud9.pdf",
      },
      {
        incident_type: "Scooter Road Rash",
        location: "Brgy. Malinao, General Luna",
        severity: "low",
        status: "resolved",
        description: "Wound irrigation and dressing performed on site.",
        docCategory: "final_report",
        docName: "GeneralLuna_EMS_Final.pdf",
      },
    ],
  },
];

async function ensureBucket(bucketName) {
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = (buckets || []).some((b) => b.name === bucketName);
  if (!exists) {
    const { error } = await supabase.storage.createBucket(bucketName, { public: true });
    if (error) throw new Error(`Failed to create bucket ${bucketName}: ${error.message}`);
    console.log(`Created storage bucket: ${bucketName}`);
  }
}

async function uploadIncidentAttachments(type, stationId, stationName, incident) {
  const attachments = [];
  const ts = Date.now();
  const rand = Math.random().toString(36).slice(2, 7);

  // 1. Upload Image
  const imgPath = `incidents/${type}/${stationId}/${ts}-${rand}-photo.png`;
  const { error: imgErr } = await supabase.storage
    .from("incident-files")
    .upload(imgPath, sampleImageBuffer, { contentType: "image/png", upsert: true });

  if (imgErr) {
    console.warn(`  Warning: image upload failed (${imgErr.message})`);
  } else {
    const { data: { publicUrl } } = supabase.storage.from("incident-files").getPublicUrl(imgPath);
    attachments.push({
      url: publicUrl,
      category: "image",
      name: `${stationName.replace(/\s+/g, "_")}_${type}_photo.png`,
    });
  }

  // 2. Upload PDF Document
  const pdfBuffer = buildSamplePdf(`${stationName} - ${incident.incident_type}`, [
    `Location: ${incident.location}`,
    `Severity: ${incident.severity.toUpperCase()}`,
    `Status: ${incident.status.toUpperCase()}`,
    `Notes: ${incident.description}`,
  ]);
  const docPath = `incidents/${type}/${stationId}/${ts}-${rand}-${incident.docName}`;
  const { error: docErr } = await supabase.storage
    .from("incident-files")
    .upload(docPath, pdfBuffer, { contentType: "application/pdf", upsert: true });

  if (docErr) {
    console.warn(`  Warning: document upload failed (${docErr.message})`);
  } else {
    const { data: { publicUrl } } = supabase.storage.from("incident-files").getPublicUrl(docPath);
    attachments.push({
      url: publicUrl,
      category: incident.docCategory,
      name: incident.docName,
    });
  }

  return attachments;
}

async function seed() {
  await ensureBucket("incident-files");

  for (const st of STATIONS) {
    console.log(`\nSeeding ${st.name} (${st.email})...`);

    // 1. Create or fetch Auth user for the station account
    const { data: usersList } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
    let authUser = (usersList?.users || []).find((u) => u.email?.toLowerCase() === st.email.toLowerCase());

    if (!authUser) {
      const { data: created, error: authErr } = await supabase.auth.admin.createUser({
        email: st.email,
        password: st.password,
        email_confirm: true,
        user_metadata: {
          first_name: st.name,
          last_name: "Surigao del Norte",
          role: "station_user",
        },
      });
      if (authErr) throw new Error(`Auth error for ${st.email}: ${authErr.message}`);
      authUser = created.user;
    }

    // 2. Create or fetch station owner's profile
    let { data: ownerProfile } = await supabase
      .from("profiles")
      .select("id")
      .eq("user_id", authUser.id)
      .maybeSingle();

    if (!ownerProfile) {
      const { data: newProf, error: profErr } = await supabase
        .from("profiles")
        .insert({
          user_id: authUser.id,
          first_name: st.name,
          last_name: "Surigao del Norte",
          email: st.email,
          contact_number: st.contact,
          role: "station_user",
          approval_status: "approved",
        })
        .select()
        .single();
      if (profErr) throw new Error(`Profile error for ${st.email}: ${profErr.message}`);
      ownerProfile = newProf;
    }

    // 3. Create or fetch station
    let { data: station } = await supabase
      .from("stations")
      .select("id")
      .eq("name", st.name)
      .maybeSingle();

    if (!station) {
      const { data: newSt, error: stErr } = await supabase
        .from("stations")
        .insert({
          name: st.name,
          address: st.address,
          contact_number: st.contact,
          email: st.email,
          district: st.district,
          is_active: true,
          approval_status: "approved",
          created_by: ownerProfile.id,
        })
        .select()
        .single();
      if (stErr) throw new Error(`Station error for ${st.name}: ${stErr.message}`);
      station = newSt;
    }

    // Station owner is linked via stations.created_by (not counted as personnel in station_members)

    // 4. Add contact-only personnel (user_id: null — NOT in Supabase Auth)
    for (const p of st.personnel) {
      let { data: pProf } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", p.email)
        .maybeSingle();

      if (!pProf) {
        const { data: createdProf, error: pErr } = await supabase
          .from("profiles")
          .insert({
            user_id: null,
            first_name: p.fullFirst,
            last_name: p.last,
            email: p.email,
            contact_number: p.contact,
            role: "station_user",
            approval_status: "approved",
          })
          .select()
          .single();
        if (pErr) throw new Error(`Personnel profile error (${p.email}): ${pErr.message}`);
        pProf = createdProf;
      }

      const { data: existingMem } = await supabase
        .from("station_members")
        .select("id")
        .eq("profile_id", pProf.id)
        .eq("station_id", station.id)
        .maybeSingle();

      if (!existingMem) {
        await supabase.from("station_members").insert({
          profile_id: pProf.id,
          station_id: station.id,
          rank: p.rank,
          position: p.position,
          is_active: true,
        });
      }
    }

    // 5. Add Equipment / PPE / Apparatus
    for (const eq of st.equipment) {
      const { data: existingEq } = await supabase
        .from("equipment")
        .select("id")
        .eq("station_id", station.id)
        .eq("serial_number", eq.serial)
        .maybeSingle();

      if (!existingEq) {
        const { error: eqErr } = await supabase.from("equipment").insert({
          station_id: station.id,
          name: eq.name,
          type: eq.type,
          serial_number: eq.serial,
          status: eq.status,
          acquisition_date: "2025-06-15",
        });
        if (eqErr) throw new Error(`Equipment error (${eq.name}): ${eqErr.message}`);
      }
    }

    // 6. Add Fire Incidents with uploaded image + PDF document
    for (const fi of st.fireIncidents) {
      const { data: existingFi } = await supabase
        .from("fire_incidents")
        .select("id")
        .eq("station_id", station.id)
        .eq("incident_type", fi.incident_type)
        .eq("location", fi.location)
        .maybeSingle();

      if (!existingFi) {
        const attachments = await uploadIncidentAttachments("fire", station.id, st.name, fi);
        const { error: fiErr } = await supabase.from("fire_incidents").insert({
          station_id: station.id,
          incident_type: fi.incident_type,
          location: fi.location,
          severity: fi.severity,
          status: fi.status,
          description: fi.description,
          reported_at: new Date().toISOString(),
          attachments,
        });
        if (fiErr) throw new Error(`Fire incident error (${fi.incident_type}): ${fiErr.message}`);
      }
    }

    // 7. Add EMS Incidents with uploaded image + PDF document
    for (const ei of st.emsIncidents) {
      const { data: existingEi } = await supabase
        .from("ems_incidents")
        .select("id")
        .eq("station_id", station.id)
        .eq("incident_type", ei.incident_type)
        .eq("location", ei.location)
        .maybeSingle();

      if (!existingEi) {
        const attachments = await uploadIncidentAttachments("ems", station.id, st.name, ei);
        const { error: eiErr } = await supabase.from("ems_incidents").insert({
          station_id: station.id,
          incident_type: ei.incident_type,
          location: ei.location,
          severity: ei.severity,
          status: ei.status,
          description: ei.description,
          reported_at: new Date().toISOString(),
          attachments,
        });
        if (eiErr) throw new Error(`EMS incident error (${ei.incident_type}): ${eiErr.message}`);
      }
    }

    console.log(`  Done: ${st.name}`);
  }

  console.log("\nAll 5 stations seeded successfully!");
}

async function cleanupOwnerMembers() {
  const { data: stations } = await supabase.from("stations").select("id, created_by");
  let removed = 0;
  for (const st of stations || []) {
    if (!st.created_by) continue;
    const { data } = await supabase
      .from("station_members")
      .delete()
      .eq("station_id", st.id)
      .eq("profile_id", st.created_by)
      .select("id");
    removed += (data || []).length;
  }
  console.log(`Removed ${removed} station-owner rows from station_members.`);
}

if (process.argv.includes("--cleanup-owners")) {
  cleanupOwnerMembers().catch((err) => {
    console.error("Cleanup failed:", err);
    process.exit(1);
  });
} else {
  seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
}
