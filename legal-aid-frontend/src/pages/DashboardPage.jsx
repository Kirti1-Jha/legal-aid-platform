import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { casesAPI, pythonAPI, translationAPI, resourceAPI } from "../services/api"
import { useOnlineStatus } from "../hooks/useOnlineStatus"
import OfflineBanner from "../components/OfflineBanner"

// ---------------------------------------------------------------------------
// Category mapping — backend classifier names -> frontend case values,
// and frontend case values -> the i18n key used for cat labels / rights.
// ---------------------------------------------------------------------------
const BACKEND_TO_FRONTEND_CATEGORY = {
  "Property":     "LAND",
  "Labour":       "LABOUR",
  "Cyber":        "CYBER",
  "Family":       "FAMILY",
  "Criminal":     "CRIMINAL",
  "Consumer":     "OTHER",
  "Women Safety": "WOMEN_SAFETY",
  "Child Safety": "CHILD_SAFETY",
  "Unclassified": "OTHER",
}

const CATEGORY_TO_I18N_KEY = {
  LAND:         "land",
  LABOUR:       "labour",
  CYBER:        "cyber",
  FAMILY:       "family",
  CRIMINAL:     "criminal",
  WOMEN_SAFETY: "womenSafety",
  CHILD_SAFETY: "childSafety",
  OTHER:        "other",
}

// spaCy / custom entity labels -> plain-language group keys
const ENTITY_LABEL_TO_GROUP = {
  PERSON: "person",
  ORG:    "org",
  GPE:    "place",
  LOC:    "place",
  DATE:   "date",
  MONEY:  "money",
}

// Groups entities returned by /api/ocr/process into plain-language buckets,
// deduplicated, for the "In Simple Words" summary.
function groupEntities(entities) {
  const groups = { person: [], org: [], place: [], date: [], money: [] }
  if (!Array.isArray(entities)) return groups
  entities.forEach((e) => {
    const groupKey = ENTITY_LABEL_TO_GROUP[e.label]
    if (groupKey && e.text && !groups[groupKey].includes(e.text)) {
      groups[groupKey].push(e.text)
    }
  })
  return groups
}

// ---------------------------------------------------------------------------
// Fetches a real, category-matched legal resource (organization, helpline,
// relevant law, action steps) from resource-matching-service. That service
// only stores English text (no i18n there), so when the UI language isn't
// English we run its translatable fields (relevantLaw + actionSteps) through
// the existing translation-service. organizationName and helplineNumber are
// left as-is — proper nouns / numbers don't need translating.
// Falls back gracefully — the UI keeps working with static rights content
// if either service is unreachable.
// ---------------------------------------------------------------------------
function useMatchedResource(backendCat, lang) {
  const [matchedResource, setMatchedResource] = useState(null)
  const [matchLoading, setMatchLoading] = useState(false)
  const [matchError, setMatchError] = useState(false)

  useEffect(() => {
    if (!backendCat) {
      setMatchedResource(null)
      setMatchError(false)
      return
    }
    let cancelled = false
    setMatchLoading(true)
    setMatchError(false)
    setMatchedResource(null) // clear any stale (possibly wrong-language) result from a prior fetch
    resourceAPI
      .get("/api/resources/match", { params: { category: backendCat } })
      .then(async (res) => {
        const resource = res.data
        if (cancelled) return

        if (lang === "en" || !resource) {
          setMatchedResource(resource)
          return
        }

        // Translate the dynamic, human-guidance fields into the active language.
        // Action steps are sent as ONE combined request (joined by a separator
        // unlikely to be translated) rather than one request per step — firing
        // many concurrent calls at a self-hosted LibreTranslate instance was
        // causing timeouts, and Promise.all failed the whole batch (falling
        // back to English) whenever even one of those calls was slow.
        const STEP_SEP = "|||"
        const steps = resource.actionSteps || []
        const stepsJoined = steps.join(` ${STEP_SEP} `)

        const [lawResult, stepsResult] = await Promise.allSettled([
          translationAPI.post("/api/translation/translate", {
            text: resource.relevantLaw,
            targetLanguage: lang,
          }),
          steps.length
            ? translationAPI.post("/api/translation/translate", {
                text: stepsJoined,
                targetLanguage: lang,
              })
            : Promise.resolve(null),
        ])
        if (cancelled) return

        const translatedLaw =
          lawResult.status === "fulfilled" && lawResult.value?.data?.translatedText
            ? lawResult.value.data.translatedText
            : resource.relevantLaw

        let translatedSteps = steps
        if (stepsResult.status === "fulfilled" && stepsResult.value?.data?.translatedText) {
          const split = stepsResult.value.data.translatedText
            .split(STEP_SEP)
            .map((s) => s.trim())
            .filter(Boolean)
          // Only use the split result if the translator preserved all the
          // separators (same step count) — otherwise keep the original
          // English steps rather than show a garbled/merged list.
          if (split.length === steps.length) translatedSteps = split
        }

        setMatchedResource({ ...resource, relevantLaw: translatedLaw, actionSteps: translatedSteps })
      })
      .catch(() => {
        if (!cancelled) {
          setMatchedResource(null)
          setMatchError(true)
        }
      })
      .finally(() => {
        if (!cancelled) setMatchLoading(false)
      })
    return () => { cancelled = true }
  }, [backendCat, lang])

  return { matchedResource, matchLoading, matchError }
}

// ---------------------------------------------------------------------------
// Web Speech API — read aloud button
// ---------------------------------------------------------------------------
function ReadAloudButton({ text, lang }) {
  const [speaking, setSpeaking] = useState(false)
  const [voiceMissing, setVoiceMissing] = useState(false)

  const langMap = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" }
  const targetLang = langMap[lang] || "en-IN"
  const targetPrefix = targetLang.split("-")[0] // e.g. "bn"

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
      // Fallback in case voiceschanged never fires on this browser.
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

    // Prefer an exact "bn-IN" match, then any "bn-*" voice, else fall
    // back to the browser's default voice so speech still plays instead
    // of silently doing nothing (many desktop browsers ship without a
    // Bengali voice pack installed by the OS).
    const exactMatch = voices.find((v) => v.lang === targetLang)
    const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix))
    const chosenVoice = exactMatch || prefixMatch

    if (!chosenVoice && targetPrefix !== "en") {
      setVoiceMissing(true)
    }

    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = targetLang
    if (chosenVoice) utter.voice = chosenVoice
    utter.rate = 0.9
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
        aria-label="Read aloud"
        className={`inline-flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-lg transition-colors
          ${speaking
            ? "bg-blue-100 text-blue-800"
            : "text-blue-700 hover:bg-blue-50"}`}
      >
        🔊 {speaking ? "…" : ""}
      </button>
      {voiceMissing && (
        <span className="text-[11px] text-amber-700 mt-0.5">
          This device has no {targetPrefix === "bn" ? "Bengali" : targetPrefix === "hi" ? "Hindi" : targetPrefix} voice installed — playing with the default voice instead.
        </span>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Persistent language switcher — script-preview buttons
// ---------------------------------------------------------------------------
function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const langs = [
    { code: "en", script: "A",  nativeName: "English" },
    { code: "hi", script: "अ", nativeName: "हिंदी" },
    { code: "bn", script: "অ", nativeName: "বাংলা" },
  ]

  return (
    <div className="flex gap-1.5" role="group" aria-label="Choose language">
      {langs.map((l) => {
        const active = i18n.language === l.code
        return (
          <button
            key={l.code}
            onClick={() => i18n.changeLanguage(l.code)}
            title={l.nativeName}
            aria-pressed={active}
            className={`flex flex-col items-center justify-center w-11 h-11 rounded-xl border-2 font-bold transition-all text-xs leading-none
              ${active
                ? "border-white bg-white text-blue-900 shadow"
                : "border-blue-600 bg-blue-800 text-blue-100 hover:bg-blue-700"}`}
          >
            <span className="text-lg leading-none">{l.script}</span>
            <span className="text-[9px] mt-0.5 opacity-80 uppercase tracking-wide">{l.code}</span>
          </button>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// 3-step case progress tracker
// ---------------------------------------------------------------------------
function CaseProgress({ status }) {
  const { t } = useTranslation()
  const steps = [
    { key: "OPEN",        icon: "📥", label: t("dashboard.status.received") },
    { key: "IN_PROGRESS", icon: "⚙️", label: t("dashboard.status.inProgress") },
    { key: "RESOLVED",    icon: "✅", label: t("dashboard.status.resolved") },
  ]
  const currentIdx = steps.findIndex((s) => s.key === status)

  return (
    <div className="flex items-start mt-4 pt-4 border-t border-gray-100" role="list" aria-label="Case progress">
      {steps.map((step, i) => {
        const done    = i <= currentIdx
        const current = i === currentIdx
        return (
          <div key={step.key} className="flex items-center flex-1 last:flex-none" role="listitem">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all
                  ${done    ? "bg-green-600 border-green-600 text-white" : "bg-gray-100 border-gray-300 text-gray-400"}
                  ${current ? "ring-4 ring-green-200" : ""}`}
                aria-current={current ? "step" : undefined}
              >
                {step.icon}
              </div>
              <span className={`text-[10px] mt-1.5 font-semibold text-center leading-tight max-w-[64px]
                ${done ? "text-green-700" : "text-gray-400"}`}>
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-1.5 mx-1 mb-5 rounded-full transition-all
                ${i < currentIdx ? "bg-green-500" : "bg-gray-200"}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// One large action card
// ---------------------------------------------------------------------------
function ActionCard({ icon, label, onClick, colorClass }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-3 rounded-2xl p-5 min-h-[110px] w-full
                  text-white shadow-md active:scale-95 transition-transform focus:outline-none
                  focus:ring-4 focus:ring-white/40 ${colorClass}`}
    >
      <span className="text-4xl" aria-hidden="true">{icon}</span>
      <span className="text-[15px] font-bold leading-tight text-center">{label}</span>
    </button>
  )
}

// ---------------------------------------------------------------------------
// Check My Rights — static, always-available rights guide by category
// ---------------------------------------------------------------------------
function RightsView({ t, lang, onBack }) {
  const [openCat, setOpenCat] = useState(null)

  const categories = [
    { key: "land",         icon: "🏡" },
    { key: "labour",       icon: "👷" },
    { key: "cyber",        icon: "💻" },
    { key: "family",       icon: "👨‍👩‍👧" },
    { key: "criminal",     icon: "⚖️" },
    { key: "womenSafety",  icon: "🚺" },
    { key: "childSafety",  icon: "🧒" },
    { key: "other",        icon: "📋" },
  ]

  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <button
          onClick={onBack}
          className="text-blue-700 font-semibold text-sm flex items-center gap-1 hover:underline focus:outline-none"
        >
          ← {t("dashboard.back")}
        </button>
        <h1 className="text-lg font-bold text-blue-900">{t("dashboard.rights.title")}</h1>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 flex items-start gap-3">
        <span className="text-2xl shrink-0" aria-hidden="true">ℹ️</span>
        <p className="text-sm text-amber-900 leading-relaxed flex-1">{t("dashboard.rights.subtitle")}</p>
      </div>

      <div className="space-y-3">
        {categories.map((cat) => {
          const open = openCat === cat.key
          const points = t(`dashboard.rights.${cat.key}.points`, { returnObjects: true })
          return (
            <div key={cat.key} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <button
                onClick={() => setOpenCat(open ? null : cat.key)}
                className="w-full flex items-center gap-3 p-4 text-left focus:outline-none"
                aria-expanded={open}
              >
                <span className="text-2xl shrink-0" aria-hidden="true">{cat.icon}</span>
                <span className="flex-1 font-bold text-gray-800 text-base">
                  {t(`dashboard.rights.${cat.key}.title`)}
                </span>
                <span className={`text-blue-700 text-lg transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true">
                  ⌄
                </span>
              </button>

              {open && (
                <div className="px-4 pb-4">
                  <ul className="space-y-2.5">
                    {Array.isArray(points) && points.map((point, i) => (
                      <li key={i} className="flex gap-2 text-sm text-gray-700 leading-relaxed">
                        <span className="text-green-600 shrink-0 mt-0.5" aria-hidden="true">✓</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <ReadAloudButton
                    text={Array.isArray(points) ? points.join(". ") : ""}
                    lang={lang}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Talk to Someone — free national helplines, tap-to-call
// ---------------------------------------------------------------------------
function HelpView({ t, onBack }) {
  const lineKeys = ["nalsa", "women", "child", "cyber", "police"]

  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <button
          onClick={onBack}
          className="text-blue-700 font-semibold text-sm flex items-center gap-1 hover:underline focus:outline-none"
        >
          ← {t("dashboard.back")}
        </button>
        <h1 className="text-lg font-bold text-blue-900">{t("dashboard.help.title")}</h1>
      </div>

      <p className="text-sm text-gray-600 mb-5 leading-relaxed">{t("dashboard.help.subtitle")}</p>

      <div className="space-y-3">
        {lineKeys.map((key) => {
          const name   = t(`dashboard.help.lines.${key}.name`)
          const desc   = t(`dashboard.help.lines.${key}.desc`)
          const number = t(`dashboard.help.lines.${key}.number`)
          return (
            <div
              key={key}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-800 text-base">{name}</p>
                <p className="text-sm text-gray-500 mt-0.5">{desc}</p>
              </div>
              <a
                href={`tel:${number}`}
                className="shrink-0 flex flex-col items-center justify-center bg-green-700 hover:bg-green-800
                           text-white rounded-xl px-4 py-3 font-bold shadow-sm active:scale-95 transition-transform"
              >
                <span className="text-lg leading-none">📞 {number}</span>
                <span className="text-[10px] mt-1 opacity-90 uppercase tracking-wide">
                  {t("dashboard.help.callBtn")}
                </span>
              </a>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Upload a Document — real file upload -> OCR -> classify -> translate
// ---------------------------------------------------------------------------
function UploadView({ t, lang, onBack, onFileCase, onTypeInstead }) {
  const [file,        setFile]        = useState(null)
  const [processing,  setProcessing]  = useState(false)
  const [result,      setResult]      = useState(null) // { extractedText, frontendCat, i18nKey, confidence }
  const [editedText,  setEditedText]  = useState("")
  const [translated,  setTranslated]  = useState("")
  const [translating, setTranslating] = useState(false)
  const [summaryTranslated,  setSummaryTranslated]  = useState("")
  const [summaryTranslating, setSummaryTranslating] = useState(false)
  const [translateError, setTranslateError] = useState("")
  const [error,        setError]      = useState("")

  const handleFileChange = async (e) => {
    const selected = e.target.files?.[0]
    if (!selected) return

    const isImage = selected.type.startsWith("image/")
    const isPdf   = selected.type === "application/pdf"
    if (!isImage && !isPdf) {
      setError(t("dashboard.upload.unsupportedFile"))
      return
    }

    setFile(selected)
    setError("")
    setResult(null)
    setTranslated("")
    setSummaryTranslated("")
    setProcessing(true)

    try {
      const formData = new FormData()
      formData.append("file", selected)
      // The pythonAPI instance has a default "Content-Type: application/json"
      // header. For FormData uploads that default must be cleared (not just
      // omitted) so the browser can generate its own multipart boundary —
      // otherwise the server receives a body it can't parse as multipart.
      const res = await pythonAPI.post("/api/ocr/process", formData, {
        headers: { "Content-Type": undefined },
      })
      const data = res.data
      const frontendCat = BACKEND_TO_FRONTEND_CATEGORY[data.category] || "OTHER"
      const i18nKey      = CATEGORY_TO_I18N_KEY[frontendCat]
      setResult({
        extractedText: data.extracted_text,
        frontendCat,
        backendCat: data.category,
        i18nKey,
        confidence: data.confidence,
        entities: data.entities,
      })
      setEditedText(data.extracted_text)
    } catch {
      setError(t("dashboard.upload.errorMsg"))
    }
    setProcessing(false)
  }

  const handleTranslate = async () => {
    if (!editedText.trim() || lang === "en") return
    setTranslating(true)
    setTranslateError("")
    try {
      const res = await translationAPI.post("/api/translation/translate", {
        text: editedText,
        targetLanguage: lang,
      })
      setTranslated(res.data.translatedText)
    } catch (err) {
      setTranslated("")
      setTranslateError(t("dashboard.upload.translateError"))
      console.error("Translation failed:", err)
    }
    setTranslating(false)
  }

  // Build the plain-language summary lines from category + extracted entities
  const entityGroups = result ? groupEntities(result.entities) : null
  const hasAnyEntities = entityGroups && Object.values(entityGroups).some((arr) => arr.length > 0)
  const summaryLines = result
    ? [
        t("dashboard.upload.simpleSummaryIntro", { category: t(`dashboard.cat.${result.i18nKey}`) }),
        ...(hasAnyEntities
          ? ["person", "org", "place", "date", "money"]
              .filter((g) => entityGroups[g].length > 0)
              .map((g) => `${t(`dashboard.upload.entityGroups.${g}`)}: ${entityGroups[g].join(", ")}`)
          : [t("dashboard.upload.noEntities")]),
      ]
    : []

  const handleTranslateSummary = async () => {
    if (lang === "en" || summaryLines.length === 0) return
    setSummaryTranslating(true)
    setTranslateError("")
    try {
      const res = await translationAPI.post("/api/translation/translate", {
        text: summaryLines.join(". "),
        targetLanguage: lang,
      })
      setSummaryTranslated(res.data.translatedText)
    } catch (err) {
      setSummaryTranslated("")
      setTranslateError(t("dashboard.upload.translateError"))
      console.error("Translation failed:", err)
    }
    setSummaryTranslating(false)
  }

  const rightsPoints = result
    ? t(`dashboard.rights.${result.i18nKey}.points`, { returnObjects: true })
    : []
  const staticNextSteps = t("dashboard.assistant.nextSteps.default", { returnObjects: true })
  const { matchedResource, matchLoading, matchError } = useMatchedResource(result?.backendCat, lang)

  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <button
          onClick={onBack}
          className="text-blue-700 font-semibold text-sm flex items-center gap-1 hover:underline focus:outline-none"
        >
          ← {t("dashboard.back")}
        </button>
        <h1 className="text-lg font-bold text-blue-900">{t("dashboard.upload.title")}</h1>
      </div>

      {!result && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <p className="text-sm text-gray-600 mb-4 leading-relaxed">{t("dashboard.upload.subtitle")}</p>

          <label className="block">
            <input
              type="file"
              accept="image/*,application/pdf"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            <span className="w-full flex flex-col items-center justify-center gap-2 border-2 border-dashed
                               border-blue-300 bg-blue-50 rounded-xl py-8 cursor-pointer hover:bg-blue-100 transition-colors">
              <span className="text-4xl" aria-hidden="true">📸</span>
              <span className="text-blue-800 font-bold text-sm">{t("dashboard.upload.chooseFileBtn")}</span>
            </span>
          </label>

          {file && !processing && (
            <p className="text-xs text-gray-500 mt-3 truncate">
              {t("dashboard.upload.selectedFile")} {file.name}
            </p>
          )}

          {processing && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4 flex items-center gap-3">
              <span className="text-2xl animate-pulse shrink-0" aria-hidden="true">🔍</span>
              <div>
                <p className="text-sm font-bold text-blue-900">{t("dashboard.readingDoc")}</p>
                <p className="text-xs text-blue-600 mt-0.5">{t("dashboard.readingDocSub")}</p>
              </div>
            </div>
          )}

          {error && (
            <p className="text-red-700 text-sm bg-red-50 border border-red-200 rounded-xl px-4 py-3 mt-4" role="alert">
              ⚠️ {error}
            </p>
          )}

          <button
            onClick={onTypeInstead}
            className="w-full text-blue-700 font-semibold text-sm py-3 mt-4 hover:underline focus:outline-none"
          >
            {t("dashboard.upload.typeInsteadBtn")}
          </button>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          {/* Extracted text — editable */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <p className="font-bold text-gray-800 mb-1">{t("dashboard.upload.extractedTitle")}</p>
            <p className="text-xs text-gray-500 mb-3">{t("dashboard.upload.extractedHint")}</p>
            <textarea
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              rows={5}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
            />
            <ReadAloudButton text={editedText} lang={lang} />

            {lang !== "en" && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                {!translated ? (
                  <button
                    onClick={handleTranslate}
                    disabled={translating}
                    className="text-sm font-semibold text-blue-700 hover:underline disabled:opacity-50 focus:outline-none"
                  >
                    {translating ? t("dashboard.upload.translating") : `🌐 ${t("dashboard.upload.translateBtn")}`}
                  </button>
                ) : (
                  <div>
                    <p className="text-xs font-bold text-blue-700 mb-1">{t("dashboard.upload.translatedTitle")}</p>
                    <p className="text-sm text-blue-900 bg-blue-50 border border-blue-100 rounded-xl p-3 leading-relaxed">
                      {translated}
                    </p>
                    <ReadAloudButton text={translated} lang={lang} />
                  </div>
                )}
                {translateError && (
                  <p className="text-red-700 text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-2 mt-2">
                    ⚠️ {translateError}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Plain-language summary */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="font-bold text-gray-800">{t("dashboard.upload.simpleSummaryTitle")}</p>
              <ReadAloudButton text={summaryLines.join(". ")} lang={lang} />
            </div>
            <ul className="space-y-2 mb-3">
              {summaryLines.map((line, i) => (
                <li key={i} className="text-sm text-gray-700 leading-relaxed flex gap-2">
                  <span className="text-blue-600 shrink-0" aria-hidden="true">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            {lang !== "en" && (
              <div className="pt-3 border-t border-gray-100">
                {!summaryTranslated ? (
                  <button
                    onClick={handleTranslateSummary}
                    disabled={summaryTranslating}
                    className="text-sm font-semibold text-blue-700 hover:underline disabled:opacity-50 focus:outline-none"
                  >
                    {summaryTranslating ? t("dashboard.upload.translating") : `🌐 ${t("dashboard.upload.translateBtn")}`}
                  </button>
                ) : (
                  <div>
                    <p className="text-xs font-bold text-blue-700 mb-1">{t("dashboard.upload.translatedTitle")}</p>
                    <p className="text-sm text-blue-900 bg-blue-50 border border-blue-100 rounded-xl p-3 leading-relaxed">
                      {summaryTranslated}
                    </p>
                    <ReadAloudButton text={summaryTranslated} lang={lang} />
                  </div>
                )}
                {translateError && (
                  <p className="text-red-700 text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-2 mt-2">
                    ⚠️ {translateError}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Detected category */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <p className="text-sm text-gray-500 mb-1">{t("dashboard.upload.resultIntro")}</p>
            <p className="text-xl font-bold text-blue-900 mb-2">
              {t(`dashboard.cat.${result.i18nKey}`)}
            </p>
            <p className="text-xs text-gray-500 italic">
              {result.confidence >= 0.5
                ? t("dashboard.assistant.confidenceHigh")
                : t("dashboard.assistant.confidenceLow")}
            </p>
            {result.frontendCat === "OTHER" && result.confidence === 0 && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
                {t("dashboard.assistant.unclassifiedNote")}
              </p>
            )}
          </div>

          {/* Rights */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="font-bold text-gray-800">{t("dashboard.assistant.yourRightsTitle")}</p>
              <ReadAloudButton
                text={Array.isArray(rightsPoints) ? rightsPoints.join(". ") : ""}
                lang={lang}
              />
            </div>
            <ul className="space-y-2.5">
              {Array.isArray(rightsPoints) && rightsPoints.map((point, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-700 leading-relaxed">
                  <span className="text-green-600 shrink-0 mt-0.5" aria-hidden="true">✓</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Next steps — real, category-matched org/helpline/law when available */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <p className="font-bold text-gray-800 mb-3">{t("dashboard.assistant.nextStepsTitle")}</p>

            {matchLoading && (
              <p className="text-sm text-gray-500 italic">{t("dashboard.assistant.matchLoading")}</p>
            )}

            {!matchLoading && matchedResource && (
              <div className="mb-3 bg-blue-50 border border-blue-100 rounded-xl p-3">
                <p className="text-sm font-bold text-blue-900">{matchedResource.organizationName}</p>
                <p className="text-xs text-blue-800 mt-0.5">{matchedResource.relevantLaw}</p>
                <a
                  href={`tel:${matchedResource.helplineNumber.replace(/[^0-9+]/g, "")}`}
                  className="mt-2 inline-flex items-center gap-1 bg-green-700 hover:bg-green-800 text-white
                             text-xs font-bold rounded-lg px-3 py-2"
                >
                  📞 {matchedResource.helplineNumber} — {t("dashboard.help.callBtn")}
                </a>
              </div>
            )}

            {!matchLoading && matchError && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
                {t("dashboard.assistant.matchError")}
              </p>
            )}

            <ol className="space-y-2.5">
              {(matchedResource?.actionSteps?.length ? matchedResource.actionSteps : staticNextSteps).map((step, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-700 leading-relaxed">
                  <span className="text-blue-700 font-bold shrink-0">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <button
            onClick={() => onFileCase({ category: result.frontendCat, description: editedText })}
            className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-4 rounded-xl text-base
                       transition-all shadow-sm focus:outline-none focus:ring-4 focus:ring-green-300"
          >
            📄 {t("dashboard.assistant.fileCaseBtn")}
          </button>
          <button
            onClick={() => { setFile(null); setResult(null); setEditedText(""); setTranslated(""); setSummaryTranslated("") }}
            className="w-full text-blue-700 font-semibold text-sm py-2 hover:underline focus:outline-none"
          >
            {t("dashboard.upload.changeFileBtn")}
          </button>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Describe My Problem — type or speak, get classified + rights + next steps
// ---------------------------------------------------------------------------
function AssistantView({ t, lang, onBack, onFileCase }) {
  const [text,      setText]      = useState("")
  const [listening, setListening] = useState(false)
  const [loading,   setLoading]   = useState(false)
  const [result,    setResult]    = useState(null) // { frontendCat, i18nKey, confidence }
  const [error,     setError]     = useState("")

  const speechSupported =
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition)

  const handleMic = () => {
    const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognitionCtor) return

    if (listening) {
      setListening(false)
      return
    }

    const recognition = new SpeechRecognitionCtor()
    const langMap = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" }
    recognition.lang = langMap[lang] || "en-IN"
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setText((prev) => (prev ? prev + " " + transcript : transcript))
    }
    recognition.onend = () => setListening(false)
    recognition.onerror = () => setListening(false)

    setListening(true)
    recognition.start()
  }

  const handleSubmit = async () => {
    if (!text.trim()) return
    setLoading(true)
    setError("")
    setResult(null)
    try {
      const res = await pythonAPI.post("/api/classify", { text })
      const backendCat  = res.data.category
      const confidence  = res.data.confidence
      const frontendCat = BACKEND_TO_FRONTEND_CATEGORY[backendCat] || "OTHER"
      const i18nKey      = CATEGORY_TO_I18N_KEY[frontendCat]
      setResult({ frontendCat, backendCat, i18nKey, confidence })
    } catch {
      setError(t("dashboard.assistant.errorMsg"))
    }
    setLoading(false)
  }

  const handleStartOver = () => {
    setText("")
    setResult(null)
    setError("")
  }

  const rightsPoints = result
    ? t(`dashboard.rights.${result.i18nKey}.points`, { returnObjects: true })
    : []
  const staticNextSteps = t("dashboard.assistant.nextSteps.default", { returnObjects: true })
  const { matchedResource, matchLoading, matchError } = useMatchedResource(result?.backendCat, lang)

  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <button
          onClick={onBack}
          className="text-blue-700 font-semibold text-sm flex items-center gap-1 hover:underline focus:outline-none"
        >
          ← {t("dashboard.back")}
        </button>
        <h1 className="text-lg font-bold text-blue-900">{t("dashboard.assistant.title")}</h1>
      </div>

      {!result && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <p className="text-sm text-gray-600 mb-4 leading-relaxed">{t("dashboard.assistant.subtitle")}</p>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            placeholder={t("dashboard.assistant.placeholder")}
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
          />

          <div className="flex items-center gap-3 mt-3">
            {speechSupported ? (
              <button
                onClick={handleMic}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm border-2 transition-all
                  ${listening
                    ? "bg-red-50 border-red-300 text-red-700 animate-pulse"
                    : "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"}`}
              >
                <span className="text-lg" aria-hidden="true">🎤</span>
                {listening ? t("dashboard.assistant.micListening") : t("dashboard.assistant.micStart")}
              </button>
            ) : (
              <p className="text-xs text-gray-400 italic flex-1">{t("dashboard.assistant.micUnsupported")}</p>
            )}
          </div>

          {error && (
            <p className="text-red-700 text-sm bg-red-50 border border-red-200 rounded-xl px-4 py-3 mt-4" role="alert">
              ⚠️ {error}
            </p>
          )}

          {loading ? (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4 flex items-center gap-3">
              <span className="text-2xl animate-pulse shrink-0" aria-hidden="true">🤔</span>
              <p className="text-sm font-bold text-blue-900">{t("dashboard.assistant.analyzing")}</p>
            </div>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!text.trim()}
              className="w-full mt-4 bg-blue-700 hover:bg-blue-800 text-white font-bold py-4 rounded-xl text-base
                         transition-all disabled:opacity-40 shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-300"
            >
              {t("dashboard.assistant.submit")}
            </button>
          )}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <p className="text-sm text-gray-500 mb-1">{t("dashboard.assistant.resultIntro")}</p>
            <p className="text-xl font-bold text-blue-900 mb-2">
              {t(`dashboard.cat.${result.i18nKey}`)}
            </p>
            <p className="text-xs text-gray-500 italic">
              {result.confidence >= 0.5
                ? t("dashboard.assistant.confidenceHigh")
                : t("dashboard.assistant.confidenceLow")}
            </p>
            {result.frontendCat === "OTHER" && result.confidence === 0 && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
                {t("dashboard.assistant.unclassifiedNote")}
              </p>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="font-bold text-gray-800">{t("dashboard.assistant.yourRightsTitle")}</p>
              <ReadAloudButton
                text={Array.isArray(rightsPoints) ? rightsPoints.join(". ") : ""}
                lang={lang}
              />
            </div>
            <ul className="space-y-2.5">
              {Array.isArray(rightsPoints) && rightsPoints.map((point, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-700 leading-relaxed">
                  <span className="text-green-600 shrink-0 mt-0.5" aria-hidden="true">✓</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <p className="font-bold text-gray-800 mb-3">{t("dashboard.assistant.nextStepsTitle")}</p>

            {matchLoading && (
              <p className="text-sm text-gray-500 italic">{t("dashboard.assistant.matchLoading")}</p>
            )}

            {!matchLoading && matchedResource && (
              <div className="mb-3 bg-blue-50 border border-blue-100 rounded-xl p-3">
                <p className="text-sm font-bold text-blue-900">{matchedResource.organizationName}</p>
                <p className="text-xs text-blue-800 mt-0.5">{matchedResource.relevantLaw}</p>
                <a
                  href={`tel:${matchedResource.helplineNumber.replace(/[^0-9+]/g, "")}`}
                  className="mt-2 inline-flex items-center gap-1 bg-green-700 hover:bg-green-800 text-white
                             text-xs font-bold rounded-lg px-3 py-2"
                >
                  📞 {matchedResource.helplineNumber} — {t("dashboard.help.callBtn")}
                </a>
              </div>
            )}

            {!matchLoading && matchError && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
                {t("dashboard.assistant.matchError")}
              </p>
            )}

            <ol className="space-y-2.5">
              {(matchedResource?.actionSteps?.length ? matchedResource.actionSteps : staticNextSteps).map((step, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-700 leading-relaxed">
                  <span className="text-blue-700 font-bold shrink-0">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <button
            onClick={() => onFileCase({ category: result.frontendCat, description: text })}
            className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-4 rounded-xl text-base
                       transition-all shadow-sm focus:outline-none focus:ring-4 focus:ring-green-300"
          >
            📄 {t("dashboard.assistant.fileCaseBtn")}
          </button>
          <button
            onClick={handleStartOver}
            className="w-full text-blue-700 font-semibold text-sm py-2 hover:underline focus:outline-none"
          >
            {t("dashboard.assistant.startOverBtn")}
          </button>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main dashboard
// ---------------------------------------------------------------------------
export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const email  = localStorage.getItem("email")
  const [cases,   setCases]   = useState([])
  const [loading, setLoading] = useState(true)
  const [view,    setView]    = useState("home") // "home" | "cases" | "newCase" | "rights" | "help" | "assistant" | "upload"
  const [prefill, setPrefill] = useState(null)   // { category, description } from assistant -> new case form

  useEffect(() => {
    if (email && view === "cases") {
      setLoading(true)
      casesAPI
        .get(`/api/cases/citizen/${email}`)
        .then((res) => setCases(res.data))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false))
    }
  }, [email, view])

  const isOnline = useOnlineStatus()

  const handleLogout = () => {
    localStorage.clear()
    window.location.href = "/login"
  }

  const goToNewCase = (data) => {
    setPrefill(data || null)
    setView("newCase")
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* ── Header ── */}
      <header className="bg-blue-900 text-white px-4 py-3 flex items-center justify-between shadow-lg sticky top-0 z-50">
        <button
          onClick={() => setView("home")}
          className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-white/50 rounded-lg"
          aria-label="Go to home"
        >
          <span className="text-2xl" aria-hidden="true">⚖️</span>
          <div className="text-left">
            <p className="font-bold text-sm leading-tight">{t("title")}</p>
            <p className="text-[10px] text-blue-200 leading-tight">{t("subtitle")}</p>
          </div>
        </button>
        <LanguageSwitcher />
      </header>

      {/* ── Offline indicator ── */}
      {!isOnline && <OfflineBanner />}

      {/* ── Main content ── */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-5">

        {/* ════ HOME ════ */}
        {view === "home" && (
          <div>
            {/* Greeting row */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xl font-bold text-blue-900">{t("dashboard.greeting")} 🙏</p>
                <p className="text-sm text-gray-500 mt-0.5 truncate max-w-[180px]">{email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="text-sm bg-white text-red-600 border-2 border-red-200 px-3 py-2 rounded-xl hover:bg-red-50 font-semibold transition-colors"
              >
                {t("dashboard.logout")}
              </button>
            </div>

            {/* Describe My Problem — featured full-width card */}
            <button
              onClick={() => setView("assistant")}
              className="w-full flex items-center gap-4 rounded-2xl p-5 mb-4 text-white shadow-md
                         bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800
                         active:scale-[0.98] transition-transform focus:outline-none focus:ring-4 focus:ring-white/40"
            >
              <span className="text-4xl shrink-0" aria-hidden="true">💬</span>
              <span className="text-left flex-1">
                <span className="block text-[16px] font-bold leading-tight">{t("dashboard.askAssistant")}</span>
                <span className="block text-xs text-indigo-100 mt-1 leading-snug">{t("dashboard.assistant.subtitle")}</span>
              </span>
            </button>

            {/* 2 × 2 action grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <ActionCard
                icon="📄"
                label={t("dashboard.uploadDoc")}
                onClick={() => setView("upload")}
                colorClass="bg-blue-700 hover:bg-blue-800"
              />
              <ActionCard
                icon="⚖️"
                label={t("dashboard.checkRights")}
                onClick={() => setView("rights")}
                colorClass="bg-green-700 hover:bg-green-800"
              />
              <ActionCard
                icon="🗂️"
                label={t("dashboard.trackCase")}
                onClick={() => setView("cases")}
                colorClass="bg-teal-700 hover:bg-teal-800"
              />
              <ActionCard
                icon="📞"
                label={t("dashboard.talkSomeone")}
                onClick={() => setView("help")}
                colorClass="bg-blue-800 hover:bg-blue-900"
              />
            </div>

            {/* Trust info strip */}
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex gap-3 items-start">
              <span className="text-2xl mt-0.5" aria-hidden="true">🛡️</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-blue-900 font-medium leading-relaxed">
                  {t("dashboard.infoText")}
                </p>
                <ReadAloudButton text={t("dashboard.infoText")} lang={i18n.language} />
              </div>
            </div>
          </div>
        )}

        {/* ════ CHECK MY RIGHTS ════ */}
        {view === "rights" && (
          <RightsView t={t} lang={i18n.language} onBack={() => setView("home")} />
        )}

        {/* ════ TALK TO SOMEONE ════ */}
        {view === "help" && (
          <HelpView t={t} onBack={() => setView("home")} />
        )}

        {/* ════ DESCRIBE MY PROBLEM ════ */}
        {view === "assistant" && (
          <AssistantView
            t={t}
            lang={i18n.language}
            onBack={() => setView("home")}
            onFileCase={goToNewCase}
          />
        )}

        {/* ════ UPLOAD A DOCUMENT ════ */}
        {view === "upload" && (
          <UploadView
            t={t}
            lang={i18n.language}
            onBack={() => setView("home")}
            onFileCase={goToNewCase}
            onTypeInstead={() => goToNewCase(null)}
          />
        )}

        {/* ════ MY CASES ════ */}
        {view === "cases" && (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <button
                onClick={() => setView("home")}
                className="text-blue-700 font-semibold text-sm flex items-center gap-1 hover:underline focus:outline-none"
              >
                ← {t("dashboard.back")}
              </button>
              <h1 className="text-lg font-bold text-blue-900">{t("dashboard.myCases")}</h1>
            </div>

            {loading ? (
              <div className="text-center py-16">
                <span className="text-5xl inline-block animate-bounce">⏳</span>
                <p className="text-gray-500 mt-4 text-base">{t("dashboard.loadingCases")}</p>
              </div>
            ) : cases.length === 0 ? (
              <div className="text-center py-14 bg-white rounded-2xl shadow-sm border border-gray-100">
                <p className="text-6xl mb-4" aria-hidden="true">📂</p>
                <p className="text-gray-800 font-semibold text-lg">{t("dashboard.noCases")}</p>
                <p className="text-gray-400 text-sm mt-1">{t("dashboard.noCasesHint")}</p>
                <button
                  onClick={() => goToNewCase(null)}
                  className="mt-6 bg-blue-700 text-white px-7 py-3 rounded-xl font-bold text-sm hover:bg-blue-800 shadow"
                >
                  📄 {t("dashboard.uploadDoc")}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {cases.map((c) => (
                  <div key={c.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full font-semibold uppercase tracking-wide">
                        {c.category}
                      </span>
                      <span className="text-xs text-gray-400 shrink-0">
                        📅 {new Date(c.createdAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>

                    <p className="mt-3 text-gray-800 text-base leading-relaxed">{c.description}</p>

                    {c.lawyerNotes && (
                      <div className="mt-3 flex gap-2 bg-blue-50 border border-blue-100 p-3 rounded-xl">
                        <span aria-hidden="true">💬</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-blue-700 mb-0.5">{t("dashboard.lawyerNote")}</p>
                          <p className="text-sm text-blue-900 leading-relaxed">{c.lawyerNotes}</p>
                          <ReadAloudButton text={c.lawyerNotes} lang={i18n.language} />
                        </div>
                      </div>
                    )}

                    <CaseProgress status={c.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ════ FILE NEW CASE ════ */}
        {view === "newCase" && (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <button
                onClick={() => setView("home")}
                className="text-blue-700 font-semibold text-sm flex items-center gap-1 hover:underline focus:outline-none"
              >
                ← {t("dashboard.back")}
              </button>
              <h1 className="text-lg font-bold text-blue-900">{t("dashboard.fileCase")}</h1>
            </div>
            <NewCaseForm
              email={email}
              onSuccess={() => { setPrefill(null); setView("cases") }}
              t={t}
              lang={i18n.language}
              initialCategory={prefill?.category}
              initialDescription={prefill?.description}
            />
          </div>
        )}
      </main>
    </div>
  )
}

// ---------------------------------------------------------------------------
// New case form
// ---------------------------------------------------------------------------
function NewCaseForm({ email, onSuccess, t, lang, initialCategory, initialDescription }) {
  const [form,    setForm]    = useState({
    category:    initialCategory    || "LAND",
    description: initialDescription || "",
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState("")

  const categories = [
    { value: "LAND",          icon: "🏡", label: t("dashboard.cat.land") },
    { value: "LABOUR",        icon: "👷", label: t("dashboard.cat.labour") },
    { value: "CYBER",         icon: "💻", label: t("dashboard.cat.cyber") },
    { value: "FAMILY",        icon: "👨‍👩‍👧", label: t("dashboard.cat.family") },
    { value: "CRIMINAL",      icon: "⚖️", label: t("dashboard.cat.criminal") },
    { value: "WOMEN_SAFETY",  icon: "🚺", label: t("dashboard.cat.womenSafety") },
    { value: "CHILD_SAFETY",  icon: "🧒", label: t("dashboard.cat.childSafety") },
    { value: "OTHER",         icon: "📋", label: t("dashboard.cat.other") },
  ]

  const handleSubmit = async () => {
    if (!form.description.trim()) {
      setError(t("dashboard.describeError"))
      return
    }
    setLoading(true)
    setError("")
    try {
      await casesAPI.post("/api/cases/create", {
        citizenEmail: email,
        category:     form.category,
        description:  form.description,
      })
      onSuccess()
    } catch {
      setError(t("dashboard.submitError"))
    }
    setLoading(false)
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">

      {/* Upload hint */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 flex items-start gap-3">
        <span className="text-3xl shrink-0" aria-hidden="true">📸</span>
        <div>
          <p className="text-sm font-bold text-amber-900">{t("dashboard.uploadHint")}</p>
          <p className="text-xs text-amber-700 mt-0.5 leading-snug">{t("dashboard.uploadHintSub")}</p>
        </div>
      </div>

      {/* OCR loading state */}
      {loading && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5 flex items-center gap-3">
          <span className="text-2xl animate-pulse shrink-0" aria-hidden="true">🔍</span>
          <div>
            <p className="text-sm font-bold text-blue-900">{t("dashboard.readingDoc")}</p>
            <p className="text-xs text-blue-600 mt-0.5">{t("dashboard.readingDocSub")}</p>
          </div>
        </div>
      )}

      <div className="space-y-5">

        {/* Category picker — tappable tiles */}
        <div>
          <label className="text-sm font-bold text-gray-700 mb-3 block">{t("dashboard.category")}</label>
          <div className="grid grid-cols-2 gap-2">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setForm({ ...form, category: cat.value })}
                className={`flex items-center gap-2 py-3 px-3 rounded-xl text-sm font-semibold border-2 transition-all text-left
                  ${form.category === cat.value
                    ? "border-blue-600 bg-blue-50 text-blue-900"
                    : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"}`}
                aria-pressed={form.category === cat.value}
              >
                <span className="text-xl" aria-hidden="true">{cat.icon}</span>
                <span className="leading-tight">{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Description textarea */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-bold text-gray-700">{t("dashboard.describe")}</label>
            <ReadAloudButton text={t("dashboard.describePlaceholder")} lang={lang} />
          </div>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={4}
            placeholder={t("dashboard.describePlaceholder")}
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
          />
        </div>

        {error && (
          <p className="text-red-700 text-sm bg-red-50 border border-red-200 rounded-xl px-4 py-3" role="alert">
            ⚠️ {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-4 rounded-xl text-base
                     transition-all disabled:opacity-50 shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-300"
        >
          {loading ? t("dashboard.submitting") : `✅ ${t("dashboard.submit")}`}
        </button>
      </div>
    </div>
  )
}