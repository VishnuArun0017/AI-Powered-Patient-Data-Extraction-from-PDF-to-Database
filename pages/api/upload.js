// pages/api/upload.js
import multer from "multer";
import { extractTextFromPDFBuffer, extractPatientFields } from "../../utils/extractor";

const storage = multer.memoryStorage();
const upload = multer({ storage });

export const config = { api: { bodyParser: false } };

function runMiddleware(req, res, fn) {
  return new Promise((resolve, reject) => {
    fn(req, res, (result) => {
      if (result instanceof Error) return reject(result);
      return resolve(result);
    });
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Only POST allowed" });

  try {
    await runMiddleware(req, res, upload.single("pdf"));

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const buffer = req.file.buffer;
    const text = await extractTextFromPDFBuffer(buffer);
    const extracted = extractPatientFields(text);

    return res.status(200).json({ success: true, extracted, rawTextSnippet: text.slice(0, 20000) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message || "Extraction failed" });
  }
}
