/**
 * AssistantPage — "Describe My Problem" (type or speak, single-shot).
 *
 * Replaces the earlier multi-turn chatbot. A back-and-forth chat needed its
 * own English-only keyword classifier and gave shallow, repetitive replies.
 * This version instead reuses the exact same battle-tested pipeline the
 * document-upload flow already uses server-side (classify → resource-match
 * → translate, all orchestrated by document-upload-service) and lands on
 * the same richly-detailed ResultPage — with real rights, action steps,
 * helpline numbers, full-page translation, and a complaint-draft generator
 * already built there. One person describes their problem once, in their
 * own language or by voice, and gets the same quality of answer as someone
 * who uploaded a document.
 */
import { useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import LanguageSwitcher from "../components/LanguageSwitcher"
import { documentAPI } from "../services/api"

const LANG_BCP47 = {
  en: "en-IN", hi: "hi-IN", bn: "bn-IN", mr: "mr-IN",
  gu: "gu-IN", ta: "ta-IN", kn: "kn-IN", or: "or-IN",
  pa: "pa-IN", te: "te-IN",
}

export default function AssistantPage() {
  const { t, i18n } = useTranslation()
  const navigate     = useNavigate()

  const [input,     setInput]     = useState("")
  const [listening, setListening] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [error,     setError]     = useState("")
  const recogRef = useRef(null)

  /* ── Speech recognition — big, unmistakable listening state ── */
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert(t("assistant.noMic"))
      return
    }
    const recog = new SpeechRecognition()
    recog.lang = LANG_BCP47[i18n.language] || "en-IN"
    recog.interimResults = true
    recog.onresult = (e) => {
      const transcript = Array.from(e.results).map(r => r[0].transcript).join("")
      setInput(transcript)
    }
    recog.onerror = () => setListening(false)
    recog.onend   = () => setListening(false)
    recogRef.current = recog
    recog.start()
    setListening(true)
  }

  const stopListening = () => {
    recogRef.current?.stop()
    setListening(false)
  }

  /* ── Submit: same pipeline as document upload, minus the OCR step ── */
  const handleAnalyze = async () => {
    const text = input.trim()
    if (!text || analyzing) return
    if (listening) stopListening()

    setAnalyzing(true)
    setError("")
    try {
      const res = await documentAPI.post("/api/documents/analyze-text", {
        text,
        targetLanguage: i18n.language,
      })
      navigate("/result", {
        state: { result: res.data, fileName: t("assistant.chatSession") },
      })
    } catch (err) {
      console.error("Analyze error:", err)
      setError(t("assistant.errorMsg"))
    }
    setAnalyzing(false)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-blue-900 text-white px-4 py-3 flex items-center justify-between shadow-lg sticky top-0 z-50">
        <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2">
          <span className="text-xl" aria-hidden="true">←</span>
          <span className="font-medium">{t("assistant.title")}</span>
        </button>
        <LanguageSwitcher />
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6 flex flex-col">
        {/* Intro card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5 flex items-start gap-3">
          <span className="text-3xl shrink-0" aria-hidden="true">⚖️</span>
          <p className="text-sm text-gray-700 leading-relaxed">{t("assistant.greeting")}</p>
        </div>

        {/* Listening indicator — full-width, high-contrast, pulsing */}
        {listening && (
          <div className="mb-4 rounded-2xl bg-red-50 border-2 border-red-300 p-5 flex flex-col items-center gap-3 animate-pulse">
            <div className="relative flex items-center justify-center">
              <span className="absolute w-16 h-16 rounded-full bg-red-300 opacity-60 animate-ping" />
              <span className="relative text-4xl">🎙️</span>
            </div>
            <p className="text-red-700 font-bold text-base">{t("assistant.listening")}</p>
          </div>
        )}

        {/* Text input */}
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("assistant.placeholder")}
          rows={5}
          className="w-full rounded-2xl border-2 border-gray-200 focus:border-blue-500 outline-none
                     p-4 text-base text-gray-800 shadow-sm resize-none mb-4"
        />

        {error && (
          <p className="text-sm text-red-600 mb-3 text-center">⚠️ {error}</p>
        )}

        {/* Mic + Analyze buttons */}
        <div className="flex gap-3">
          <button
            onClick={listening ? stopListening : startListening}
            aria-pressed={listening}
            className={`shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center text-2xl shadow-md
                        active:scale-95 transition-all
                        ${listening
                          ? "bg-red-600 text-white ring-4 ring-red-200"
                          : "bg-white border-2 border-blue-200 text-blue-700"}`}
          >
            🎙️
          </button>
          <button
            onClick={handleAnalyze}
            disabled={!input.trim() || analyzing}
            className="flex-1 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed
                       text-white font-bold rounded-2xl shadow-md active:scale-95 transition-transform
                       flex items-center justify-center gap-2"
          >
            {analyzing ? (
              <>⏳ {t("assistant.analyzing")}</>
            ) : (
              <>{t("assistant.analyze")} →</>
            )}
          </button>
        </div>
      </main>
    </div>
  )
}
