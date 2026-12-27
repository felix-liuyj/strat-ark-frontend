import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { getNavigationCounts } from "@/api/navigation";
import { useApi } from "@/hooks/useApi";
import { useT } from "@/i18n/i18n";
import type { NavigationCounts } from "@/types/navigation";

const NavigationContext = createContext<NavigationCounts | null>(null);

export function useNavigationCounts() {
  return useContext(NavigationContext);
}

function useAlertSound(enabled: boolean) {
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!enabled || !window.AudioContext) return;
    const unlock = () => {
      const context = audio.current ??= new AudioContext();
      if (context.state === "suspended") void context.resume().catch(() => {});
    };
    if (navigator.userActivation?.isActive) unlock();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      void audio.current?.close();
      audio.current = null;
    };
  }, [enabled]);
  return audio;
}

function beep(audio: AudioContext | null) {
  if (!audio || audio.state !== "running" || !document.hasFocus()) return;
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  tone.frequency.value = 780;
  gain.gain.setValueAtTime(0.06, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.14);
  tone.connect(gain).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + 0.15);
}

function useInboxAlerts(counts: NavigationCounts | null) {
  const t = useT();
  const newest = useRef<number | null>(null);
  const audio = useAlertSound(!!counts?.soundAlerts);
  useEffect(() => {
    const id = counts?.latestUnreadId;
    if (!counts || id === undefined) return;
    const previous = newest.current;
    newest.current = Math.max(id, previous ?? 0);
    if (previous === null || id <= previous) return;
    window.dispatchEvent(new Event("stratark:inbox-arrived"));
    if (counts.soundAlerts) beep(audio.current);
    if (counts.desktopAlerts && window.Notification?.permission === "granted") {
      try {
        new Notification(t("notif.newMessage"), { tag: "stratark-inbox", silent: true });
      } catch {
        // 部分移动浏览器只支持通过 Service Worker 通知，站内角标仍然可用。
      }
    }
  }, [counts, audio, t]);
}

export function NavigationProvider({ children }: { children: ReactNode }) {
  const { data, refetch, loading } = useApi<NavigationCounts>(getNavigationCounts, []);
  useInboxAlerts(data);
  useEffect(() => {
    window.addEventListener("stratark:navigation-changed", refetch);
    return () => window.removeEventListener("stratark:navigation-changed", refetch);
  }, [refetch]);
  useEffect(() => {
    if (loading) return;
    const timer = window.setTimeout(refetch, 60_000);
    return () => window.clearTimeout(timer);
  }, [refetch, loading, data]);
  return <NavigationContext.Provider value={data}>{children}</NavigationContext.Provider>;
}
