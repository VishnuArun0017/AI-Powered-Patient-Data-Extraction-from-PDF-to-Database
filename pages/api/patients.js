// pages/api/patients.js
import dbConnect from "../../lib/mongoose";
import Patient from "../../models/Patient";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Only POST allowed" });

  try {
    await dbConnect();
    const body = req.body || {};
    if (!body.patientName) return res.status(400).json({ error: "patientName required" });

    const data = {
      patientName: body.patientName || null,
      patientId: body.patientId || null,
      email: body.email || null,
      age: body.age ?? null,
      sex: body.sex || null,
      dob: body.dob ? new Date(body.dob) : null,
      contactNumber: body.contactNumber || null,
      address: body.address || null,
      previousConditions: body.previousConditions || null,
      currentMedications: body.currentMedications || null,
      familyHistory: body.familyHistory || null,
      knownAllergies: body.knownAllergies || null,
      chiefComplaint: body.chiefComplaint || null,
      referringPhysician: body.referringPhysician || null,
      neurologicalSymptoms: body.neurologicalSymptoms || null
    };

    const saved = await Patient.create(data);
    return res.status(201).json({ success: true, data: saved });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message || "Failed to save patient" });
  }
}
