import { useState } from "react"

const LANG_BCP47 = {
  en: "en-IN", hi: "hi-IN", bn: "bn-IN", mr: "mr-IN",
  gu: "gu-IN", ta: "ta-IN", kn: "kn-IN", or: "or-IN",
  pa: "pa-IN", te: "te-IN",
}

const LANG_NAMES = {
  en: "English", hi: "Hindi", bn: "Bengali", mr: "Marathi",
  gu: "Gujarati", ta: "Tamil", kn: "Kannada", or: "Odia",
  pa: "Punjabi", te: "Telugu",
}

export default function ReadAloudButton({ text, lang, className = "" }) {
  const [speaking, setSpeaking] = useState(false)
  const [voiceMissing, setVoiceMissing] = useState(false)

  const targetLang = LANG_BCP47[lang] || "en-IN"
  const targetPrefix = targetLang.split("-")[0]

  // Voices load asynchronously in some browsers (notably Chrome) — the
  // first call right after page load can see an empty list even when
  // voices exist, so wait for `voiceschanged` if nothing is loaded yet.
  const getVoicesAsync = () =>
    new Promise((resolve) => {
      const existing = window.speechSynthesis.getVoices()
      if (existing.length > 0) {
        resolve(existing)
        return
      }
      const onChange = () => {
        window.speechSynthesis.removeEventListener("voiceschanged", onChange)
        resolve(window.speechSynthesis.getVoices())
      }
      window.speechSynthesis.addEventListener("voiceschanged", onChange)
      setTimeout(() => resolve(window.speechSynthesis.getVoices()), 500)
    })

  const handleSpeak = async () => {
    if (!window.speechSynthesis) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }

    setVoiceMissing(false)
    const voices = await getVoicesAsync()

    // Prefer an exact match (e.g. "bn-IN"), then any voice with the same
    // language prefix, else fall back to the browser's default voice so
    // speech still plays instead of silently doing nothing — many desktop
    // browsers ship without voice packs for several Indian languages.
    const exactMatch = voices.find((v) => v.lang === targetLang)
    const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix))
    const chosenVoice = exactMatch || prefixMatch

    if (!chosenVoice && targetPrefix !== "en") {
      setVoiceMissing(true)
    }

    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = targetLang
    if (chosenVoice) utter.voice = chosenVoice
    utter.rate = 0.88
    utter.onend = () => setSpeaking(false)
    utter.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(utter)
  }

  return (
    <div className="inline-flex flex-col items-start">
      <button
        onClick={handleSpeak}
        title="Read aloud"
        aria-label={speaking ? "Stop reading" : "Read aloud"}
        className={`inline-flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-lg transition-colors
          ${speaking ? "bg-blue-100 text-blue-800" : "text-blue-700 hover:bg-blue-50"} ${className}`}
      >
        🔊{speaking ? " …" : ""}
      </button>
      {voiceMissing && (
        <span className="text-[11px] text-amber-700 mt-0.5">
          No {LANG_NAMES[lang] || lang} voice installed on this device — playing with the default voice instead.
        </span>
      )}
    </div>
  )
}
