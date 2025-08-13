"use client"

import { useState } from "react"

export default function Home() {
  const [file, setFile] = useState(null)
  const [extracted, setExtracted] = useState(null)
  const [rawText, setRawText] = useState("")
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  async function handleExtract(e) {
    e.preventDefault()
    if (!file) return alert("Choose a PDF first")
    setLoading(true)
    setMessage("")

    const fd = new FormData()
    fd.append("pdf", file)

    const res = await fetch("/api/upload", { method: "POST", body: fd })
    const json = await res.json()
    setLoading(false)

    if (!json.success) {
      setMessage(json.error || "Extraction failed")
      return
    }

    setExtracted(json.extracted)
    setRawText(json.rawTextSnippet || "")
  }

  function updateField(key, value) {
    setExtracted((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSave() {
    if (!extracted) return
    setSaving(true)
    setMessage("")

    const payload = { ...extracted }
    if (payload.age) payload.age = Number.parseInt(payload.age, 10)

    const res = await fetch("/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    const json = await res.json()
    setSaving(false)
    if (json.success) {
      setMessage("Saved successfully")
      setExtracted(null)
      setRawText("")
      setFile(null)
    } else {
      setMessage(json.error || "Save failed")
    }
  }

  return (
    <div className="container">
      <style jsx>{`
        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: linear-gradient(135deg, #1a202c 0%, #2d3748 50%, #1e3a8a 100%);
          min-height: 100vh;
          color: #e2e8f0;
        }

        .header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .title {
          font-size: 2.5rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
          text-shadow: 0 2px 4px rgba(0,0,0,0.3);
          background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .subtitle {
          font-size: 1.1rem;
          color: #94a3b8;
          margin-top: 0.5rem;
        }

        .upload-section {
          background: rgba(30, 41, 59, 0.8);
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 10px 25px rgba(0,0,0,0.3);
          margin-bottom: 2rem;
          border: 1px solid #334155;
          backdrop-filter: blur(10px);
        }

        .upload-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .file-input-wrapper {
          position: relative;
          display: inline-block;
          width: 100%;
        }

        .file-input {
          position: absolute;
          opacity: 0;
          width: 100%;
          height: 100%;
          cursor: pointer;
        }

        .file-input-label {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          border: 2px dashed #475569;
          border-radius: 12px;
          background: rgba(51, 65, 85, 0.5);
          color: #cbd5e1;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          min-height: 120px;
        }

        .file-input-label:hover {
          border-color: #3b82f6;
          background: rgba(59, 130, 246, 0.1);
          color: #60a5fa;
        }

        .file-selected {
          border-color: #10b981;
          background: rgba(16, 185, 129, 0.1);
          color: #34d399;
        }

        .extract-button {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
        }

        .extract-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.6);
          background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
        }

        .extract-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .message {
          padding: 1rem;
          border-radius: 8px;
          margin: 1rem 0;
          font-weight: 500;
        }

        .message.error {
          background: rgba(239, 68, 68, 0.2);
          color: #fca5a5;
          border: 1px solid #dc2626;
        }

        .message.success {
          background: rgba(16, 185, 129, 0.2);
          color: #6ee7b7;
          border: 1px solid #10b981;
        }

        .extracted-section {
          background: rgba(30, 41, 59, 0.8);
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 10px 25px rgba(0,0,0,0.3);
          border: 1px solid #334155;
          backdrop-filter: blur(10px);
        }

        .section-title {
          font-size: 1.5rem;
          font-weight: 600;
          color: #f1f5f9;
          margin: 0 0 1.5rem 0;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .fields-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .field-group {
          display: flex;
          flex-direction: column;
        }

        .field-label {
          font-weight: 600;
          color: #cbd5e1;
          margin-bottom: 0.5rem;
          text-transform: capitalize;
          font-size: 0.9rem;
        }

        .field-input {
          padding: 0.75rem 1rem;
          border: 2px solid #475569;
          border-radius: 8px;
          font-size: 1rem;
          transition: all 0.3s ease;
          background: rgba(51, 65, 85, 0.5);
          color: #e2e8f0;
        }

        .field-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
          background: rgba(51, 65, 85, 0.8);
        }

        .field-input::placeholder {
          color: #64748b;
        }

        .save-button {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);
        }

        .save-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(16, 185, 129, 0.6);
          background: linear-gradient(135deg, #059669 0%, #047857 100%);
        }

        .save-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .raw-text-section {
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 1px solid #475569;
        }

        .raw-text-preview {
          background: rgba(15, 23, 42, 0.8);
          border: 1px solid #475569;
          border-radius: 8px;
          padding: 1.5rem;
          max-height: 300px;
          overflow: auto;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          font-size: 0.875rem;
          line-height: 1.6;
          color: #94a3b8;
          white-space: pre-wrap;
        }

        .loading-spinner {
          display: inline-block;
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: #ffffff;
          animation: spin 1s ease-in-out infinite;
          margin-right: 0.5rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .container {
            padding: 1rem;
          }

          .title {
            font-size: 2rem;
          }

          .upload-section,
          .extracted-section {
            padding: 1.5rem;
          }

          .fields-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .upload-form {
            gap: 1rem;
          }

          .file-input-label {
            padding: 1.5rem;
            min-height: 100px;
          }
        }

        @media (max-width: 480px) {
          .container {
            padding: 0.5rem;
          }

          .title {
            font-size: 1.75rem;
          }

          .upload-section,
          .extracted-section {
            padding: 1rem;
          }

          .extract-button,
          .save-button {
            padding: 0.875rem 1.5rem;
            font-size: 0.9rem;
          }
        }
      `}</style>

      <div className="header">
        <h1 className="title">Medical Receptionist</h1>
        <p className="subtitle">Upload and process patient PDF documents</p>
      </div>

      <div className="upload-section">
        <form onSubmit={handleExtract} className="upload-form">
          <div className="file-input-wrapper">
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0])}
              className="file-input"
              id="pdf-upload"
            />
            <label htmlFor="pdf-upload" className={`file-input-label ${file ? "file-selected" : ""}`}>
              {file ? <span>📄 {file.name}</span> : <span>📁 Click to select a PDF file or drag and drop</span>}
            </label>
          </div>

          <button type="submit" disabled={loading} className="extract-button">
            {loading && <span className="loading-spinner"></span>}
            {loading ? "Extracting..." : "Extract Patient Data"}
          </button>
        </form>
      </div>

      {message && <div className={`message ${message.includes("successfully") ? "success" : "error"}`}>{message}</div>}

      {extracted && (
        <div className="extracted-section">
          <h2 className="section-title">✏️ Edit Extracted Fields</h2>

          <div className="fields-grid">
            {Object.keys(extracted).map((k) => (
              <div key={k} className="field-group">
                <label className="field-label">{k.replace(/([A-Z])/g, " $1").trim()}</label>
                <input
                  value={extracted[k] ?? ""}
                  onChange={(e) => updateField(k, e.target.value)}
                  className="field-input"
                  placeholder={`Enter ${k.toLowerCase()}`}
                />
              </div>
            ))}
          </div>

          <button onClick={handleSave} disabled={saving} className="save-button">
            {saving && <span className="loading-spinner"></span>}
            {saving ? "Saving..." : "💾 Save to Database"}
          </button>

          <div className="raw-text-section">
            <h3 className="section-title">📄 Raw Text Preview</h3>
            <div className="raw-text-preview">{rawText}</div>
          </div>
        </div>
      )}
    </div>
  )
}
