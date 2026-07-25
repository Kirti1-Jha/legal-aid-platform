/**
 * UploadPage — Feature 1 (Document Upload) + Feature 2 (OCR loading state)
 *
 * Supports: PDF upload, image upload, camera capture.
 * Calls document-upload-service POST /api/documents/upload
 * On success → navigates to /result with the AI analysis in route state.
 */
import { useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { documentAPI } from "../services/api"
import LanguageSwitcher from "../components/LanguageSwitcher"
import ReadAloudButton from "../components/ReadAloudButton"

const LANG_CODES = {
  en: "en", hi: "hi", bn: "bn", mr: "mr",
  gu: "gu", ta: "ta", kn: "kn", or: "or", pa: "pa", te: "te",
}

const OCR_STEPS = [
  "upload.step1",
  "upload.step2",
  "upload.step3",
  "upload.step4",
]

export default function UploadPage() {
  const { t, i18n } = useTranslation()
  const navigate     = useNavigate()
  const fileRef      = useRef(null)
  const cameraRef    = useRef(null)

  const [preview,    setPreview]    = useState(null)   // image data-URL
  const [fileName,   setFileName]   = useState(null)
  const [file,       setFile]       = useState(null)
  const [status,     setStatus]     = useState("idle") // idle | analyzing | error
  const [step,       setStep]       = useState(0)      // 0-3 progress step
  const [error,      setError]      = useState("")

  /* ---------- file selection ---------- */
  const handleFile = (f) => {
    if (!f) return
    setFile(f)
    setFileName(f.name)
    setError("")
    if (f.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onload = (e) => setPreview(e.target.result)
      reader.readAsDataURL(f)
    } else {
      setPreview(null)
    }
  }

  /* ---------- upload & OCR pipeline ---------- */
  const handleUpload = async () => {
    if (!file) return
    setStatus("analyzing")
    setStep(0)
    setError("")

    // Fake step progression (OCR takes 3-10 s per architecture docs)
    const stepTimer = setInterval(() => {
      setStep(s => (s < OCR_STEPS.length - 1 ? s + 1 : s))
    }, 2200)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("targetLanguage", LANG_CODES[i18n.language] || "en")

      const res = await documentAPI.post("/api/documents/upload", formData)

      clearInterval(stepTimer)
      setStep(OCR_STEPS.length - 1)

      // Navigate to result page with full AI response
      navigate("/result", { state: { result: res.data, fileName: file.name } })
    } catch (err) {
      clearInterval(stepTimer)
      setStatus("error")
      setError(t("upload.errorMsg"))
      console.error("Upload error:", err)
    }
  }

  /* ---------- render ---------- */
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* Header */}
      <header className="bg-blue-900 text-white px-4 py-3 flex items-center justify-between shadow-lg sticky top-0 z-50">
        <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2">
          <span className="text-2xl">⚖️</span>
          <div>
            <p className="font-bold text-sm leading-tight">{t("title")}</p>
            <p className="text-[10px] text-blue-200 leading-tight">{t("subtitle")}</p>
          </div>
        </button>
        <LanguageSwitcher />
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-5">

        {/* Back + title */}
        <div className="flex items-center gap-3 mb-5">
          <button onClick={() => navigate("/dashboard")}
            className="text-blue-700 font-semibold text-sm flex items-center gap-1 hover:underline">
            ← {t("dashboard.back")}
          </button>
          <h1 className="text-lg font-bold text-blue-900">{t("upload.title")}</h1>
        </div>

        {status === "analyzing" ? (
          /* ── OCR Progress ── */
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            <div className="text-5xl mb-4 animate-pulse">🔍</div>
            <h2 className="text-lg font-bold text-blue-900 mb-1">{t("upload.analyzingTitle")}</h2>
            <p className="text-sm text-gray-500 mb-6">{t("upload.analyzingSub")}</p>

            {/* Step indicators */}
            <div className="space-y-3 text-left">
              {OCR_STEPS.map((key, i) => (
                <div key={key} className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm shrink-0
                    ${i < step  ? "bg-green-500 text-white" :
                      i === step ? "bg-blue-600 text-white animate-pulse" :
                                   "bg-gray-100 text-gray-400"}`}>
                    {i < step ? "✓" : i + 1}
                  </div>
                  <span className={`text-sm font-medium ${i <= step ? "text-gray-800" : "text-gray-400"}`}>
                    {t(key)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* ── Upload method cards ── */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {/* Image / PDF file — accepts both, so no separate PDF button needed */}
              <button
                onClick={() => fileRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800
                           text-white rounded-2xl p-4 min-h-[100px] shadow transition-transform active:scale-95"
              >
                <span className="text-3xl">🖼️</span>
                <span className="text-xs font-bold text-center leading-tight">{t("upload.chooseFile")}</span>
              </button>
              <input ref={fileRef} type="file" accept="image/*,application/pdf"
                className="hidden" onChange={e => handleFile(e.target.files?.[0])} />

              {/* Camera */}
              <button
                onClick={() => cameraRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 bg-green-700 hover:bg-green-800
                           text-white rounded-2xl p-4 min-h-[100px] shadow transition-transform active:scale-95"
              >
                <span className="text-3xl">📷</span>
                <span className="text-xs font-bold text-center leading-tight">{t("upload.takePhoto")}</span>
              </button>
              <input ref={cameraRef} type="file" accept="image/*" capture="environment"
                className="hidden" onChange={e => handleFile(e.target.files?.[0])} />
            </div>

            {/* Supported languages strip */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 mb-5 flex items-start gap-2">
              <span className="text-lg shrink-0">🌐</span>
              <div>
                <p className="text-xs font-semibold text-blue-800">{t("upload.langsSupported")}</p>
                <p className="text-xs text-blue-600 mt-0.5">{t("upload.langsList")}</p>
              </div>
            </div>

            {/* Preview / file name */}
            {(preview || fileName) && (
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 mb-5">
                {preview && (
                  <img src={preview} alt="Document preview"
                    className="w-full max-h-52 object-contain rounded-xl mb-3 border border-gray-100" />
                )}
                {fileName && !preview && (
                  <div className="flex items-center gap-3 py-2">
                    <span className="text-3xl">📄</span>
                    <div>
                      <p className="text-sm font-semibold text-gray-800 break-all">{fileName}</p>
                      <p className="text-xs text-gray-500">{t("upload.readyToAnalyze")}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4 text-sm text-red-700 flex gap-2">
                <span>⚠️</span>
                <div className="flex-1">
                  {error}
                  <ReadAloudButton text={error} lang={i18n.language} className="ml-2" />
                </div>
              </div>
            )}

            {/* Analyze button */}
            <button
              onClick={handleUpload}
              disabled={!file || status === "analyzing"}
              className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-4 rounded-xl text-base
                         transition-all disabled:opacity-40 shadow focus:outline-none focus:ring-4 focus:ring-blue-300"
            >
              {file ? `🔍 ${t("upload.analyze")}` : t("upload.selectFirst")}
            </button>

            {/* Hint */}
            <p className="text-center text-xs text-gray-400 mt-4">{t("upload.hint")}</p>
          </>
        )}
      </main>
    </div>
  )
}
