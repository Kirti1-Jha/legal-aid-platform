import { useState } from "react"
import { authAPI } from "../services/api"
import { useTranslation } from "react-i18next"
import LanguageSwitcher from "../components/LanguageSwitcher"

export default function LoginPage() {
  const { t } = useTranslation()
  const [isLogin, setIsLogin] = useState(true)
  const [form, setForm]       = useState({ email: "", password: "" })
  const [error, setError]     = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    setLoading(true)
    setError("")
    try {
      if (isLogin) {
        const res = await authAPI.post("/api/auth/login", {
          email: form.email,
          password: form.password,
        })
        localStorage.setItem("token", res.data)
        localStorage.setItem("email", form.email)
        window.location.href = "/dashboard"
      } else {
        await authAPI.post("/api/auth/register", {
          email: form.email,
          password: form.password,
          role: "CITIZEN",
        })
        setIsLogin(true)
        setError(t("success"))
      }
    } catch (err) {
      setError(err.response?.data || t("error"))
    }
    setLoading(false)
  }

  const handleKey = (e) => { if (e.key === "Enter") handleSubmit() }

  return (
    <div className="min-h-screen bg-blue-950 flex flex-col">

      {/* ── Header with language switcher ── */}
      <header className="px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">⚖️</span>
          <div>
            <p className="font-bold text-sm text-white leading-tight">{t("title")}</p>
            <p className="text-[10px] text-blue-300 leading-tight">{t("subtitle")}</p>
          </div>
        </div>
        <LanguageSwitcher />
      </header>

      {/* ── Hero strip ── */}
      <div className="px-6 pt-4 pb-8 text-center">
        <div className="text-5xl mb-3">⚖️</div>
        <h1 className="text-2xl font-bold text-white leading-snug">{t("login.heroTitle")}</h1>
        <p className="text-blue-300 text-sm mt-2 leading-relaxed">{t("login.heroSub")}</p>
      </div>

      {/* ── Card ── */}
      <div className="flex-1 bg-white rounded-t-3xl px-5 pt-6 pb-10 max-w-lg w-full mx-auto">

        {/* Login / Register toggle */}
        <div className="flex bg-slate-100 rounded-xl p-1 mb-6">
          <button
            onClick={() => { setIsLogin(true); setError("") }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all
              ${isLogin ? "bg-white shadow text-blue-800" : "text-gray-500"}`}
          >
            {t("loginTab")}
          </button>
          <button
            onClick={() => { setIsLogin(false); setError("") }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all
              ${!isLogin ? "bg-white shadow text-blue-800" : "text-gray-500"}`}
          >
            {t("register")}
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t("email")}</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              onKeyDown={handleKey}
              placeholder="you@example.com"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3.5 text-base
                         focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t("password")}</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              onKeyDown={handleKey}
              placeholder="••••••••"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3.5 text-base
                         focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {error && (
          <p className={`mt-4 text-sm text-center px-3 py-2.5 rounded-xl font-medium
            ${error === t("success")
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"}`}>
            {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full mt-6 bg-blue-700 hover:bg-blue-800 text-white font-bold py-4 rounded-xl
                     text-base transition-all disabled:opacity-50 shadow focus:outline-none
                     focus:ring-4 focus:ring-blue-300"
        >
          {loading ? "…" : isLogin ? t("loginBtn") : t("registerBtn")}
        </button>

        {/* Trust badges */}
        <div className="mt-8 flex items-center justify-center gap-3 text-xs text-gray-400">
          <span>🔒 {t("login.secure")}</span>
          <span>•</span>
          <span>🇮🇳 {t("login.free")}</span>
        </div>

        <p className="text-center text-xs text-gray-400 mt-3">{t("footer")}</p>
      </div>
    </div>
  )
}
