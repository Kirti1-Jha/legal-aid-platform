/**
 * DashboardPage — redesigned for rural, semi-literate users.
 * Uses extracted shared components: LanguageSwitcher, CaseProgress, ReadAloudButton.
 * "Check My Rights" and "Talk to Someone" open dedicated static views
 * (RightsView / HelpView, restored from the original app — fully offline,
 * no network calls). The conversational Assistant lives at its own route,
 * /assistant, reachable via the hero banner above the action grid.
 */
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { casesAPI } from "../services/api"
import LanguageSwitcher from "../components/LanguageSwitcher"
import CaseProgress from "../components/CaseProgress"
import ReadAloudButton from "../components/ReadAloudButton"
import { useOnlineStatus } from "../hooks/useOnlineStatus"
import OfflineBanner from "../components/OfflineBanner"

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
// Check My Rights — static, browse-by-category rights content (works offline,
// no network calls). Restored from the original app; content lives in
// i18n.js under rights.* (en/hi/bn have full translations, other
// languages fall back to English automatically via i18next's fallbackLng).
// ---------------------------------------------------------------------------
function RightsView({ t, lang, onBack }) {
  const [openCat, setOpenCat] = useState(null)

  const categories = [
    { key: "fundamental",  icon: "📜" },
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
        <h1 className="text-lg font-bold text-blue-900">{t("rights.title")}</h1>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 flex items-start gap-3">
        <span className="text-2xl shrink-0" aria-hidden="true">ℹ️</span>
        <p className="text-sm text-amber-900 leading-relaxed flex-1">{t("rights.subtitle")}</p>
      </div>

      <div className="space-y-3">
        {categories.map((cat) => {
          const open = openCat === cat.key
          const points = t(`rights.${cat.key}.points`, { returnObjects: true })
          return (
            <div key={cat.key} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <button
                onClick={() => setOpenCat(open ? null : cat.key)}
                className="w-full flex items-center gap-3 p-4 text-left focus:outline-none"
                aria-expanded={open}
              >
                <span className="text-2xl shrink-0" aria-hidden="true">{cat.icon}</span>
                <span className="flex-1 font-bold text-gray-800 text-base">
                  {t(`rights.${cat.key}.title`)}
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
// Talk to Someone — free national helplines, tap-to-call. Also restored
// from the original app; content lives in i18n.js under help.*.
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
        <h1 className="text-lg font-bold text-blue-900">{t("help.title")}</h1>
      </div>

      <p className="text-sm text-gray-600 mb-5 leading-relaxed">{t("help.subtitle")}</p>

      <div className="space-y-3">
        {lineKeys.map((key) => {
          const name   = t(`help.lines.${key}.name`)
          const desc   = t(`help.lines.${key}.desc`)
          const number = t(`help.lines.${key}.number`)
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
                  {t("help.callBtn")}
                </span>
              </a>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const navigate     = useNavigate()
  const email        = localStorage.getItem("email")

  const [cases,   setCases]   = useState([])
  const [loading, setLoading] = useState(true)
  const [view,    setView]    = useState("home") // "home" | "cases" | "newCase"
  const isOnline = useOnlineStatus()

  useEffect(() => {
    if (email && view === "cases") {
      setLoading(true)
      casesAPI
        .get(`/api/cases/citizen/${email}`)
        .then(res => setCases(res.data))
        .catch(err => console.error(err))
        .finally(() => setLoading(false))
    }
  }, [email, view])

  const handleLogout = () => {
    localStorage.clear()
    window.location.href = "/login"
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

      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-5">

        {/* ════ HOME ════ */}
        {view === "home" && (
          <div>
            {/* Greeting */}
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

            {/* Hero — Describe My Problem (conversational assistant) */}
            <button
              onClick={() => navigate("/assistant")}
              className="w-full text-left bg-gradient-to-r from-blue-800 to-blue-600 text-white rounded-2xl p-5 mb-4
                         shadow-md active:scale-95 transition-transform flex items-start gap-3"
            >
              <span className="text-3xl shrink-0" aria-hidden="true">💬</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-base mb-1">{t("assistant.title")}</p>
                <p className="text-sm text-blue-100 leading-snug line-clamp-2">{t("assistant.greeting")}</p>
              </div>
            </button>

            {/* 2 × 2 action grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <ActionCard
                icon="📄"
                label={t("dashboard.uploadDoc")}
                onClick={() => navigate("/upload")}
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
                  onClick={() => navigate("/upload")}
                  className="mt-6 bg-blue-700 text-white px-7 py-3 rounded-xl font-bold text-sm hover:bg-blue-800 shadow"
                >
                  📄 {t("dashboard.uploadDoc")}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {cases.map(c => (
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

        {/* ════ FILE NEW CASE (quick form, full upload flow is at /upload) ════ */}
        {view === "newCase" && (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <button onClick={() => setView("home")}
                className="text-blue-700 font-semibold text-sm flex items-center gap-1 hover:underline focus:outline-none">
                ← {t("dashboard.back")}
              </button>
              <h1 className="text-lg font-bold text-blue-900">{t("dashboard.fileCase")}</h1>
            </div>
            <NewCaseForm email={email} onSuccess={() => setView("cases")} t={t} lang={i18n.language} />
          </div>
        )}
      </main>
    </div>
  )
}

function NewCaseForm({ email, onSuccess, t, lang }) {
  const [form,    setForm]    = useState({ category: "LAND", description: "" })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState("")

  const categories = [
    { value: "LAND",     icon: "🏡", label: t("dashboard.cat.land") },
    { value: "LABOUR",   icon: "👷", label: t("dashboard.cat.labour") },
    { value: "CYBER",    icon: "💻", label: t("dashboard.cat.cyber") },
    { value: "FAMILY",   icon: "👨‍👩‍👧", label: t("dashboard.cat.family") },
    { value: "CRIMINAL", icon: "⚖️", label: t("dashboard.cat.criminal") },
    { value: "OTHER",    icon: "📋", label: t("dashboard.cat.other") },
  ]

  const handleSubmit = async () => {
    if (!form.description.trim()) { setError(t("dashboard.describeError")); return }
    setLoading(true)
    setError("")
    try {
      await casesAPI.post("/api/cases/create", {
        citizenEmail: email,
        category: form.category,
        description: form.description,
      })
      onSuccess()
    } catch { setError(t("dashboard.submitError")) }
    setLoading(false)
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      {loading && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5 flex items-center gap-3">
          <span className="text-2xl animate-pulse" aria-hidden="true">🔍</span>
          <p className="text-sm font-bold text-blue-900">{t("dashboard.readingDoc")}</p>
        </div>
      )}
      <div className="space-y-5">
        <div>
          <label className="text-sm font-bold text-gray-700 mb-3 block">{t("dashboard.category")}</label>
          <div className="grid grid-cols-2 gap-2">
            {categories.map(cat => (
              <button key={cat.value} onClick={() => setForm({ ...form, category: cat.value })}
                className={`flex items-center gap-2 py-3 px-3 rounded-xl text-sm font-semibold border-2 transition-all text-left
                  ${form.category === cat.value ? "border-blue-600 bg-blue-50 text-blue-900" : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"}`}
                aria-pressed={form.category === cat.value}>
                <span className="text-xl" aria-hidden="true">{cat.icon}</span>
                <span className="leading-tight">{cat.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-sm font-bold text-gray-700 mb-2 block">{t("dashboard.describe")}</label>
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
            rows={4} placeholder={t("dashboard.describePlaceholder")}
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-blue-500 resize-none leading-relaxed" />
        </div>
        {error && (
          <p className="text-red-700 text-sm bg-red-50 border border-red-200 rounded-xl px-4 py-3" role="alert">⚠️ {error}</p>
        )}
        <button onClick={handleSubmit} disabled={loading}
          className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-4 rounded-xl text-base transition-all disabled:opacity-50 shadow-sm">
          {loading ? t("dashboard.submitting") : `✅ ${t("dashboard.submit")}`}
        </button>
      </div>
    </div>
  )
}
