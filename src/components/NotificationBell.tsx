import { Link } from "react-router-dom";
import { useNavigationCounts } from "@/shell/NavigationProvider";
import { useT } from "@/i18n/i18n";

export function NotificationBell() {
  const t = useT();
  const unread = useNavigationCounts()?.notifications ?? 0;
  return (
    <Link className="icon-btn" aria-label={t("a11y.notifications")} to="/notifications">
      {unread > 0 && <span className="ping" />}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
      </svg>
    </Link>
  );
}
