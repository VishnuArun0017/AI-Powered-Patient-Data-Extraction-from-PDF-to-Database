// models/Patient.js
import mongoose from "mongoose";

const PatientSchema = new mongoose.Schema({
  patientName: String,
  patientId: String,
  email: String,
  age: Number,
  sex: String,
  dob: Date,
  contactNumber: String,
  address: String,
  previousConditions: String,
  currentMedications: String,
  familyHistory: String,
  knownAllergies: String,
  chiefComplaint: String,
  referringPhysician: String,
  neurologicalSymptoms: String
}, { timestamps: true });

export default mongoose.models.Patient || mongoose.model("Patient", PatientSchema);
