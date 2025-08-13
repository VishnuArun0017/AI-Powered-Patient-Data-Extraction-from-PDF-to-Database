// utils/extractor.js
import pdfParse from "pdf-parse";
import fs from "fs";
import path from "path";
import { fromPath } from "pdf2pic";
import Tesseract from "tesseract.js";

const TMP = path.join(process.cwd(), "tmp");
if (!fs.existsSync(TMP)) fs.mkdirSync(TMP, { recursive: true });

export async function extractTextFromPDFBuffer(buffer) {
  try {
    const data = await pdfParse(buffer);
    if (data && data.text && data.text.trim().length > 30) {
      return data.text;
    }
  } catch (e) {
    // continue to OCR fallback
  }

  const tmpPdf = path.join(TMP, `upload_${Date.now()}.pdf`);
  fs.writeFileSync(tmpPdf, buffer);

  const store = fromPath(tmpPdf, {
    density: 200,
    saveFilename: "page",
    savePath: TMP,
    format: "png",
    width: 1400,
    height: 1800,
  });

  let fullText = "";
  for (let i = 1; i <= 6; i++) {
    try {
      const out = await store(i);
      if (!out || !out.path) break;
      const result = await Tesseract.recognize(out.path, "eng", { logger: () => {} });
      fullText += result.data.text + "\n";
      try { fs.unlinkSync(out.path); } catch {}
    } catch (err) {
      break;
    }
  }

  try { fs.unlinkSync(tmpPdf); } catch (e) {}
  return fullText;
}

function findFirst(text, patterns) {
  for (const pat of patterns) {
    const re = new RegExp(pat, "i");
    const m = text.match(re);
    if (m && m[1]) return m[1].trim();
  }
  return "";
}

export function extractPatientFields(text) {
  const patterns = {
    patientName: ["Patient Name[:\\s]+(.+)", "Name[:\\s]+(.+)(?:\\n|$)"],
    patientId: ["Patient ID[:\\s]+([A-Z0-9-_.]+)", "ID[:\\s]+([A-Z0-9-_.]+)"],
    email: ["Email[:\\s]+([\\w.%+-]+@[\\w.-]+\\.[A-Za-z]{2,6})"],
    age: ["Age[:\\s]+(\\d{1,3})"],
    sex: ["Sex[:\\s]+(Male|Female|Other|M|F)"],
    dob: ["DOB[:\\s]+(.+)", "Date of Birth[:\\s]+(.+)"],
    contactNumber: ["Contact(?: Number)?[:\\s]+([\\d+\\-\\s()]{7,25})", "Phone[:\\s]+([\\d+\\-\\s()]{7,25})"],
    address: ["Address[:\\s]+([\\s\\S]+?)\\n\\s*(?:Previous|Current|Phone|Email|$)", "Address[:\\s]+(.+)"],
    previousConditions: ["Previous Conditions[:\\s]+([\\s\\S]+?)\\n\\s*(?:Current|Medications|$)", "Previous Conditions[:\\s]+(.+)"],
    currentMedications: ["Current Medications[:\\s]+([\\s\\S]+?)\\n\\s*(?:Family|Allergies|$)", "Current Medications[:\\s]+(.+)"],
    familyHistory: ["Family History[:\\s]+([\\s\\S]+?)\\n\\s*(?:Known|Allergies|$)", "Family History[:\\s]+(.+)"],
    knownAllergies: ["Known Allergies[:\\s]+(.+)", "Allergies[:\\s]+(.+)"],
    chiefComplaint: ["Chief Complaint[:\\s]+([\\s\\S]+?)\\n\\s*(?:Referring|Doctor|$)", "Chief Complaint[:\\s]+(.+)"],
    referringPhysician: ["Referring Physician[:\\s]+(.+)", "Referring Doctor[:\\s]+(.+)"],
    neurologicalSymptoms: ["Neurological Symptoms[:\\s]+([\\s\\S]+?)\\n", "Neurological Symptoms[:\\s]+(.+)"]
  };

  const out = {};
  for (const [k, pats] of Object.entries(patterns)) {
    out[k] = findFirst(text, pats) || "";
  }

  out.age = out.age ? parseInt(out.age, 10) : null;
  if (out.dob) {
    const d = new Date(out.dob);
    if (!isNaN(d.getTime())) out.dob = d.toISOString();
  }

  return out;
}
