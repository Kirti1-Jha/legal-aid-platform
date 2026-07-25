/**
 * ResultPage — Features 3, 4, 5, 6, 8
 *
 * Displays AI analysis from /result route state:
 *  - Case category card + confidence
 *  - Extracted entities (names, dates, FIR, land details)
 *  - Document summary
 *  - Rights & applicable acts
 *  - Suggested steps timeline
 *  - Required documents
 *  - Nearby authorities + helplines
 *  - Translation button (calls translation-service)
 *  - Download / print complaint draft
 */
import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import LanguageSwitcher from "../components/LanguageSwitcher"
import ReadAloudButton from "../components/ReadAloudButton"
import { translationAPI } from "../services/api"
import { buildComplaintDraft } from "../utils/complaintDraft"

/* ── Category → colour + icon ── */
const CATEGORY_META = {
  "Property":           { color: "bg-amber-600",  icon: "🏡" },
  "Land":               { color: "bg-amber-600",  icon: "🏡" },
  "Labour":             { color: "bg-orange-600", icon: "👷" },
  "Employment":         { color: "bg-orange-600", icon: "👷" },
  "Cyber":              { color: "bg-indigo-600", icon: "💻" },
  "Cyber Crime":        { color: "bg-indigo-600", icon: "💻" },
  "Fraud":              { color: "bg-red-700",    icon: "🚨" },
  "Cheque Bounce":      { color: "bg-red-600",    icon: "🏦" },
  "Family":             { color: "bg-pink-600",   icon: "👨‍👩‍👧" },
  "Marriage":           { color: "bg-pink-500",   icon: "💍" },
  "Divorce":            { color: "bg-pink-700",   icon: "⚖️" },
  "Child Custody":      { color: "bg-pink-700",   icon: "👶" },
  "Women Safety":       { color: "bg-purple-700", icon: "🛡️" },
  "Women":              { color: "bg-purple-700", icon: "🛡️" },
  "Domestic Violence":  { color: "bg-purple-800", icon: "⚠️" },
  "Criminal":           { color: "bg-red-800",    icon: "👮" },
  "Police Complaint":   { color: "bg-blue-800",   icon: "👮" },
  "Consumer":           { color: "bg-teal-600",   icon: "🛒" },
  "RTI":                { color: "bg-green-700",  icon: "📋" },
  "Government Scheme":  { color: "bg-green-700",  icon: "🏛️" },
  "Senior Citizen":     { color: "bg-blue-700",   icon: "👴" },
  "Education":          { color: "bg-sky-600",    icon: "🎓" },
  "Medical":            { color: "bg-rose-600",   icon: "🏥" },
  "Housing":            { color: "bg-amber-700",  icon: "🏠" },
  "Rental":             { color: "bg-amber-500",  icon: "🔑" },
  "Civil":              { color: "bg-gray-700",   icon: "⚖️" },
  "Child Safety":       { color: "bg-blue-600",   icon: "👧" },
  "Others":             { color: "bg-gray-600",   icon: "📋" },
  "Unclassified":       { color: "bg-gray-500",   icon: "❓" },
}

function categoryMeta(cat) {
  return CATEGORY_META[cat] || { color: "bg-gray-600", icon: "📋" }
}

/* ── Section card wrapper ── */
function Section({ title, icon, children, text, lang }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold text-blue-900 flex items-center gap-2">
          <span>{icon}</span> {title}
        </h2>
        {text && <ReadAloudButton text={text} lang={lang} />}
      </div>
      {children}
    </div>
  )
}

/* ── Main component ── */
export default function ResultPage() {
  const { t, i18n }    = useTranslation()
  const navigate        = useNavigate()
  const { state }       = useLocation()
  const result          = state?.result || {}
  const fileName        = state?.fileName || ""

  const [translatingAll, setTranslatingAll] = useState(false)
  const [translatedAll,  setTranslatedAll]  = useState(null) // null = showing English/original
  const [translateError, setTranslateError] = useState(false)
  const [showComplaint, setShowComplaint] = useState(false)
  const [printing,     setPrinting]     = useState(false)

  /* ── derived data ── */
  const category   = result.category    || "Unclassified"
  const confidence = result.confidence  || 0
  const text       = result.extracted_text || ""
  const entities   = result.entities    || []
  const resources  = result.legal_resources || {}
  const meta       = categoryMeta(category)

  const persons    = entities.filter(e => e.label === "PERSON")
  const dates      = entities.filter(e => e.label === "DATE")
  const locations  = entities.filter(e => ["GPE", "LOC", "FAC"].includes(e.label))
  const money      = entities.filter(e => e.label === "MONEY")
  const orgs       = entities.filter(e => e.label === "ORG")
  const lawEnts    = entities.filter(e => !["PERSON","DATE","GPE","LOC","FAC","MONEY","ORG"].includes(e.label))

  const complaintDraft = buildComplaintDraft({
    category,
    description: text.slice(0, 300),
    entities,
    email: localStorage.getItem("email"),
  })

  /* ── translate the whole report (not just the extracted text) ── */
  const ARRAY_FIELDS = new Set(["rights", "applicableActs", "actionSteps", "requiredDocuments", "governmentOffices", "faqs"])

  const handleTranslateAll = async () => {
    if (i18n.language === "en") return
    if (translatedAll) return // already translated + cached
    setTranslatingAll(true)
    setTranslateError(false)

    const fields = {}
    if (text) fields.text = text
    if (category) fields.category = category
    if (resources.rights?.length) fields.rights = resources.rights.join("\n")
    if (resources.applicableActs?.length) fields.applicableActs = resources.applicableActs.join("\n")
    if (resources.relevantLaw) fields.relevantLaw = resources.relevantLaw
    if (resources.actionSteps?.length) fields.actionSteps = resources.actionSteps.join("\n")
    if (resources.requiredDocuments?.length) fields.requiredDocuments = resources.requiredDocuments.join("\n")
    if (resources.organizationName) fields.organizationName = resources.organizationName
    if (resources.governmentOffices?.length) fields.governmentOffices = resources.governmentOffices.join("\n")
    if (resources.faqs?.length) fields.faqs = resources.faqs.join("\n")

    const keys = Object.keys(fields)
    try {
      const results = await Promise.all(
        keys.map(k =>
          translationAPI.post("/api/translation/translate", {
            text: fields[k],
            sourceLanguage: "en",
            targetLanguage: i18n.language,
          }).then(res => res.data?.translatedText || fields[k])
        )
      )
      const out = {}
      keys.forEach((k, i) => {
        out[k] = ARRAY_FIELDS.has(k) ? results[i].split("\n") : results[i]
      })
      setTranslatedAll(out)
    } catch {
      setTranslateError(true)
    }
    setTranslatingAll(false)
  }

  // Convenience accessor: translated value if available, else the original.
  const tr = (key, fallback) => translatedAll?.[key] ?? fallback

  // A cached translation belongs to one language only — drop it if the
  // person switches languages so stale text doesn't leak across languages.
  useEffect(() => {
    setTranslatedAll(null)
    setTranslateError(false)
  }, [i18n.language])

  /* ── print complaint ── */
  const handlePrint = () => {
    setPrinting(true)
    setTimeout(() => {
      window.print()
      setPrinting(false)
    }, 100)
  }

  if (!result.category && !result.extracted_text) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center p-8">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-gray-600 font-medium">{t("result.noData")}</p>
          <button onClick={() => navigate("/upload")}
            className="mt-4 bg-blue-700 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-blue-800">
            {t("upload.title")}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Print styles injected inline */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: white; }
        }
        .print-only { display: none; }
      `}</style>

      {/* Header */}
      <header className="bg-blue-900 text-white px-4 py-3 flex items-center justify-between shadow-lg sticky top-0 z-50 no-print">
        <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2">
          <span className="text-2xl">⚖️</span>
          <div>
            <p className="font-bold text-sm leading-tight">{t("title")}</p>
            <p className="text-[10px] text-blue-200 leading-tight">{t("subtitle")}</p>
          </div>
        </button>
        <LanguageSwitcher />
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-5 space-y-4">

        {/* Back */}
        <div className="flex items-center gap-3 no-print">
          <button onClick={() => navigate("/upload")}
            className="text-blue-700 font-semibold text-sm flex items-center gap-1 hover:underline">
            ← {t("result.back")}
          </button>
          {fileName && <span className="text-xs text-gray-400 truncate">{fileName}</span>}
        </div>

        {/* ── Translate whole report ── */}
        {i18n.language !== "en" && (
          <div className="no-print bg-white rounded-2xl shadow-sm border border-blue-100 p-4 flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-blue-900">
                {translatedAll ? "✅ " + t("result.translatedNotice") : t("result.translateAllHint")}
              </p>
              {translateError && (
                <p className="text-xs text-red-600 mt-1">⚠️ {t("result.translateError")}</p>
              )}
            </div>
            <button
              onClick={translatedAll ? () => setTranslatedAll(null) : handleTranslateAll}
              disabled={translatingAll}
              className="shrink-0 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl disabled:opacity-50 shadow-sm transition-colors"
            >
              {translatingAll
                ? "⏳ " + t("result.translating")
                : translatedAll
                  ? t("result.showOriginal")
                  : "🌐 " + t("result.translate")}
            </button>
          </div>
        )}

        {/* ── 1. Category Card ── */}
        <div className={`${meta.color} rounded-2xl p-5 text-white shadow-md`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-widest opacity-80">{t("result.caseType")}</span>
            <span className="text-3xl">{meta.icon}</span>
          </div>
          <p className="text-2xl font-bold mb-3">{tr("category", result.category_translated || category)}</p>
          {/* Confidence bar */}
          <div>
            <div className="flex justify-between text-xs opacity-80 mb-1">
              <span>{t("result.confidence")}</span>
              <span>{Math.round(confidence * 100)}%</span>
            </div>
            <div className="h-2 bg-white/30 rounded-full">
              <div className="h-2 bg-white rounded-full transition-all"
                style={{ width: `${Math.round(confidence * 100)}%` }} />
            </div>
          </div>
        </div>

        {/* ── 2. Extracted Entities ── */}
        {entities.length > 0 && (
          <Section title={t("result.keyInfo")} icon="🔎" lang={i18n.language}>
            <div className="space-y-2">
              {persons.length   > 0 && <EntityRow icon="👤" label={t("result.persons")}   items={persons} />}
              {dates.length     > 0 && <EntityRow icon="📅" label={t("result.dates")}     items={dates} />}
              {locations.length > 0 && <EntityRow icon="📍" label={t("result.locations")} items={locations} />}
              {orgs.length      > 0 && <EntityRow icon="🏛️" label={t("result.orgs")}      items={orgs} />}
              {money.length     > 0 && <EntityRow icon="💰" label={t("result.money")}     items={money} />}
              {lawEnts.length   > 0 && <EntityRow icon="📜" label={t("result.other")}     items={lawEnts} />}
            </div>
          </Section>
        )}

        {/* ── 3. Extracted Text / Summary ── */}
        {text && (
          <Section title={t("result.extractedText")} icon="📝"
            text={tr("text", text)} lang={i18n.language}>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap line-clamp-6">
              {tr("text", text)}
            </p>
          </Section>
        )}

        {/* ── 4. Rights ── */}
        {resources.rights?.length > 0 && (
          <Section title={t("result.rights")} icon="⚖️"
            text={tr("rights", resources.rights).join(". ")} lang={i18n.language}>
            <ul className="space-y-2">
              {tr("rights", resources.rights).map((r, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-800 leading-relaxed">
                  <span className="text-green-600 mt-0.5 shrink-0">✅</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* ── 5. Applicable Acts ── */}
        {(resources.relevantLaw || resources.applicableActs?.length > 0) && (
          <Section title={t("result.acts")} icon="📜" lang={i18n.language}>
            {resources.applicableActs?.length > 0 ? (
              <ul className="space-y-1">
                {tr("applicableActs", resources.applicableActs).map((a, i) => (
                  <li key={i} className="text-sm text-gray-700 flex gap-2">
                    <span className="text-blue-500 shrink-0">📌</span><span>{a}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-700">{tr("relevantLaw", resources.relevantLaw)}</p>
            )}
            {resources.importantSections?.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-bold text-gray-500 uppercase mb-1">{t("result.sections")}</p>
                <div className="flex flex-wrap gap-2">
                  {resources.importantSections.map((s, i) => (
                    <span key={i} className="text-xs bg-blue-50 text-blue-800 border border-blue-100 px-2 py-1 rounded-lg font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Section>
        )}

        {/* ── 6. Suggested Steps Timeline ── */}
        {resources.actionSteps?.length > 0 && (
          <Section title={t("result.steps")} icon="🗺️"
            text={tr("actionSteps", resources.actionSteps).join(". ")} lang={i18n.language}>
            <ol className="relative border-l-2 border-blue-200 ml-3 space-y-4">
              {tr("actionSteps", resources.actionSteps).map((step, i) => (
                <li key={i} className="pl-5 relative">
                  <div className="absolute -left-[13px] top-0.5 w-6 h-6 rounded-full bg-blue-700 text-white
                                  flex items-center justify-center text-xs font-bold shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-sm text-gray-800 leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>
          </Section>
        )}

        {/* ── 7. Required Documents ── */}
        {resources.requiredDocuments?.length > 0 && (
          <Section title={t("result.requiredDocs")} icon="📁" lang={i18n.language}>
            <ul className="space-y-2">
              {tr("requiredDocuments", resources.requiredDocuments).map((d, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-700">
                  <span className="shrink-0">📎</span><span>{d}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* ── 8. Authorities + Helpline ── */}
        {(resources.organizationName || resources.helplineNumber || resources.governmentOffices?.length > 0) && (
          <Section title={t("result.authorities")} icon="🏛️" lang={i18n.language}>
            {resources.organizationName && (
              <div className="flex gap-2 mb-2 text-sm text-gray-800">
                <span>🏢</span><span className="font-semibold">{tr("organizationName", resources.organizationName)}</span>
              </div>
            )}
            {resources.helplineNumber && (
              <a href={`tel:${resources.helplineNumber.replace(/\D/g, "")}`}
                className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-2">
                <span className="text-xl">📞</span>
                <div>
                  <p className="text-xs font-bold text-green-700">{t("result.helpline")}</p>
                  <p className="text-sm font-bold text-green-900">{resources.helplineNumber}</p>
                </div>
              </a>
            )}
            {tr("governmentOffices", resources.governmentOffices || []).map((o, i) => (
              <p key={i} className="text-sm text-gray-700 flex gap-2 mt-1">
                <span>🏛️</span><span>{o}</span>
              </p>
            ))}
          </Section>
        )}

        {/* ── 9. FAQs ── */}
        {resources.faqs?.length > 0 && (
          <Section title={t("result.faqs")} icon="❓" lang={i18n.language}>
            <div className="space-y-3">
              {tr("faqs", resources.faqs).map((faq, i) => (
                <div key={i} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-sm font-semibold text-blue-900">{faq}</p>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* ── 10. Complaint Draft ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 no-print">
          <button
            onClick={() => setShowComplaint(v => !v)}
            className="w-full flex items-center justify-between text-left"
          >
            <h2 className="font-bold text-blue-900 flex items-center gap-2">
              ✍️ {t("result.complaint")}
            </h2>
            <span className="text-gray-400 text-lg">{showComplaint ? "▲" : "▼"}</span>
          </button>

          {showComplaint && (
            <div className="mt-4">
              <pre className="text-xs text-gray-700 bg-slate-50 rounded-xl p-4 overflow-auto max-h-64
                             whitespace-pre-wrap leading-relaxed font-sans">
                {complaintDraft}
              </pre>
              <button onClick={handlePrint} disabled={printing}
                className="mt-3 w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-xl
                           text-sm transition-all disabled:opacity-50">
                {printing ? "⏳" : "🖨️"} {t("result.downloadPdf")}
              </button>
            </div>
          )}
        </div>

        {/* Print-only complaint */}
        <div className="print-only p-8">
          <h1 className="text-xl font-bold mb-4">Legal Complaint Draft</h1>
          <pre className="whitespace-pre-wrap text-sm leading-relaxed font-sans">
            {complaintDraft}
          </pre>
        </div>

        {/* Action row */}
        <div className="flex gap-3 pb-4 no-print">
          <button onClick={() => navigate("/assistant")}
            className="flex-1 bg-green-700 hover:bg-green-800 text-white font-bold py-3 rounded-xl text-sm shadow">
            💬 {t("result.askAssistant")}
          </button>
          <button onClick={() => navigate("/upload")}
            className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-xl text-sm shadow">
            📄 {t("result.newDoc")}
          </button>
        </div>
      </main>
    </div>
  )
}

/* ── Entity row helper ── */
function EntityRow({ icon, label, items }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="shrink-0 mt-0.5">{icon}</span>
      <div>
        <span className="font-semibold text-gray-500 text-xs uppercase tracking-wide">{label}: </span>
        <span className="text-gray-800">{items.map(e => e.text).join(" • ")}</span>
      </div>
    </div>
  )
}
