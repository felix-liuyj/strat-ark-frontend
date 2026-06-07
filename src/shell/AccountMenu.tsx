import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme, type ThemePref } from "@/theme/theme";
import { useLang, useT, type Lang } from "@/i18n/i18n";
import { ACCOUNTS, accountTagline, useAuth } from "@/auth/auth";

const THEME_OPTS: { value: ThemePref; label: string }[] = [
  { value: "dark", label: "account.dark" },
  { value: "light", label: "account.light" },
  { value: "auto", label: "account.auto" },
];

const LANG_OPTS: { value: Lang; label: string }[] = [
  { value: "zh", label: "account.lang.zh" },
  { value: "en", label: "account.lang.en" },
];

export function AccountMenu({ active = false }: { active?: boolean }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { pref, setPref } = useTheme();
  const { lang, setLang } = useLang();
  const t = useT();
  const { user, switchAccount } = useAuth();

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="acct-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`acct ${active ? "active-acct" : ""}`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <div className="av">{user.letter}</div>
        <div style={{ textAlign: "left", minWidth: 0 }}>
          <div className="nm">{user.name}</div>
          <div className="rl">{t(accountTagline(user))}</div>
        </div>
        <svg className="acct-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M6 15l6-6 6 6" />
        </svg>
      </button>

      <div className={`acct-menu ${open ? "open" : ""}`} role="menu">
        <div className="am-section">
          <div className="am-label">{t("account.theme")}</div>
          <div className="am-seg am-seg-3">
            {THEME_OPTS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={pref === opt.value ? "on" : ""}
                onClick={(e) => {
                  e.stopPropagation();
                  setPref(opt.value);
                }}
              >
                {t(opt.label)}
              </button>
            ))}
          </div>
        </div>
        <div className="am-section">
          <div className="am-label">{t("account.language")}</div>
          <div className="am-seg">
            {LANG_OPTS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={lang === opt.value ? "on" : ""}
                onClick={(e) => {
                  e.stopPropagation();
                  setLang(opt.value);
                }}
              >
                {t(opt.label)}
              </button>
            ))}
          </div>
        </div>
        <div className="am-divider" />
        <div className="am-section">
          <div className="am-label">{t("account.switchAccount")}</div>
          {ACCOUNTS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`am-acct ${a.id === user.id ? "on" : ""}`}
              role="menuitemradio"
              aria-checked={a.id === user.id}
              onClick={(e) => {
                e.stopPropagation();
                switchAccount(a.id);
                setOpen(false);
              }}
            >
              <span className="am-acct-av">{a.letter}</span>
              <span className="am-acct-meta">
                <span className="am-acct-nm">{a.name}</span>
                <span className="am-acct-rl">{t(accountTagline(a))}</span>
              </span>
              {a.id === user.id && (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}>
                  <path d="M5 12l4 4L19 7" />
                </svg>
              )}
            </button>
          ))}
        </div>
        <div className="am-divider" />
        <Link className="am-item" to="/user" role="menuitem">
          <svg width="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
          <span>{t("account.userCenter")}</span>
        </Link>
        <Link className="am-item am-danger" to="/login" role="menuitem">
          <svg width="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          <span>{t("account.signOut")}</span>
        </Link>
      </div>
    </div>
  );
}
