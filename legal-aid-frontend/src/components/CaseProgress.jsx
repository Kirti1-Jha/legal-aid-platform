import { useTranslation } from "react-i18next"

export default function CaseProgress({ status }) {
  const { t } = useTranslation()
  const steps = [
    { key: "OPEN",        icon: "📥", label: t("dashboard.status.received") },
    { key: "IN_PROGRESS", icon: "⚙️", label: t("dashboard.status.inProgress") },
    { key: "RESOLVED",    icon: "✅", label: t("dashboard.status.resolved") },
  ]
  const currentIdx = steps.findIndex(s => s.key === status)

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
