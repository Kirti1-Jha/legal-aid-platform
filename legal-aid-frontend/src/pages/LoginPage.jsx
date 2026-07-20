import { useState } from "react"
import { authAPI } from "../services/api"
import { useTranslation } from 'react-i18next'

export default function LoginPage() {
  const { t, i18n } = useTranslation()
  const [isLogin, setIsLogin] = useState(true)
  const [form, setForm] = useState({ email: "", password: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError("")
    try {
      if (isLogin) {
        const res = await authAPI.post("/api/auth/login", {
          email: form.email,
          password: form.password
        })
        localStorage.setItem("token", res.data)
        localStorage.setItem("email", form.email)
        window.location.href = "/dashboard"
      } else {
        await authAPI.post("/api/auth/register", {
          email: form.email,
          password: form.password,
          role: "CITIZEN"
        })
        setIsLogin(true)
        setError(t('success'))
      }
    } catch (err) {
      setError(err.response?.data || t('error'))
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-green-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">

        {/* Language Selector */}
        <div className="flex justify-end mb-4">
          <select
            onChange={(e) => i18n.changeLanguage(e.target.value)}
            defaultValue="hi"
            className="text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-orange-400"
          >
            <option value="en">English</option>
            <option value="hi">हिंदी</option>
            <option value="bn">বাংলা</option>
          </select>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">⚖️</div>
          <h1 className="text-2xl font-bold text-gray-800">{t('title')}</h1>
          <p className="text-gray-500 text-sm mt-1">{t('subtitle')}</p>
        </div>

        {/* Toggle */}
        <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
          <button onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${isLogin ? "bg-white shadow text-orange-600" : "text-gray-500"}`}>
            {t('login')}
          </button>
          <button onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${!isLogin ? "bg-white shadow text-orange-600" : "text-gray-500"}`}>
            {t('register')}
          </button>
        </div>

        {/* Form — sirf email aur password */}
        <div className="space-y-4">
          <input type="email" name="email" placeholder={t('email')}
            value={form.email} onChange={handleChange}
            className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
          <input type="password" name="password" placeholder={t('password')}
            value={form.password} onChange={handleChange}
            className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
        </div>

        {error && (
          <p className={`text-sm mt-3 text-center ${error.includes('login') || error.includes('Login') || error.includes('লগইন') ? "text-green-600" : "text-red-500"}`}>
            {error}
          </p>
        )}

        <button onClick={handleSubmit} disabled={loading}
          className="w-full mt-6 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg transition-all disabled:opacity-50">
          {loading ? "..." : isLogin ? t('loginBtn') : t('registerBtn')}
        </button>

        <p className="text-center text-xs text-gray-400 mt-6">🇮🇳 {t('footer')}</p>
      </div>
    </div>
  )
}