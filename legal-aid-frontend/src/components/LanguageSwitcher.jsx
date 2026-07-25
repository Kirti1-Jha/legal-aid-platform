import { useState } from "react"
import { useTranslation } from "react-i18next"

const LANGUAGES = [
  { code: "en", script: "A",  name: "English"    },
  { code: "hi", script: "अ", name: "हिंदी"       },
  { code: "bn", script: "অ", name: "বাংলা"       },
  { code: "mr", script: "म", name: "मराठी"       },
  { code: "gu", script: "ગ", name: "ગુજરાતી"    },
  { code: "ta", script: "த", name: "தமிழ்"       },
  { code: "kn", script: "ಕ", name: "ಕನ್ನಡ"      },
  { code: "or", script: "ଓ", name: "ଓଡ଼ିଆ"      },
  { code: "pa", script: "ਪ", name: "ਪੰਜਾਬੀ"     },
  { code: "te", script: "త", name: "తెలుగు"     },
]

export default function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const current = LANGUAGES.find(l => l.code === i18n.language) || LANGUAGES[0]

  const select = (code) => {
    i18n.changeLanguage(code)
    setOpen(false)
  }

  return (
    <div className="relative">
      {/* Current language trigger */}
      <button
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex flex-col items-center justify-center w-12 h-12 rounded-xl border-2 border-blue-500
                   bg-white text-blue-900 font-bold shadow hover:border-blue-600 transition-all"
      >
        <span className="text-xl leading-none">{current.script}</span>
        <span className="text-[9px] mt-0.5 uppercase tracking-wide opacity-70">{current.code}</span>
      </button>

      {/* Dropdown grid */}
      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            role="listbox"
            className="absolute right-0 top-14 z-50 bg-white border border-gray-200 rounded-2xl shadow-xl p-3
                       grid grid-cols-2 gap-2 w-52"
          >
            {LANGUAGES.map(l => (
              <button
                key={l.code}
                role="option"
                aria-selected={i18n.language === l.code}
                onClick={() => select(l.code)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border-2 transition-all text-left
                  ${i18n.language === l.code
                    ? "border-blue-600 bg-blue-50 text-blue-900"
                    : "border-transparent hover:border-blue-200 hover:bg-slate-50 text-gray-700"}`}
              >
                <span className="text-lg leading-none w-6 text-center">{l.script}</span>
                <span className="leading-tight text-xs">{l.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
