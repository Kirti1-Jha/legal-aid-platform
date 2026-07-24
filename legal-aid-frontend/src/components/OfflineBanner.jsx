import { useTranslation } from "react-i18next"

export default function OfflineBanner() {
  const { t } = useTranslation()

  return (
    <div
      role="status"
      className="bg-amber-100 text-amber-900 text-xs font-medium px-4 py-2 flex items-center gap-2 border-b border-amber-300"
    >
      <span aria-hidden="true">📶</span>
      <span>{t("dashboard.offline")}</span>
    </div>
  )
}
