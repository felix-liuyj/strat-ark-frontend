import { useEffect, useRef } from "react";
import gsap from "gsap";

/** 资源利用条（对应设计稿 .meter > i[data-w]）。宽度从 0 到 width，1s，power2.out。 */
export function Meter({ width, color }: { width: string; color: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.width = width;
      return;
    }
    const tween = gsap.fromTo(el, { width: 0 }, { width, duration: 1, delay: 0.4, ease: "power2.out" });
    // 安全兜底：rAF 被节流（ticker 几乎不前进）时，进度条会卡在 0 宽，直接落到目标宽度。
    const timer = window.setTimeout(() => {
      if (gsap.ticker.frame < 6) {
        tween.kill();
        el.style.width = width;
      }
    }, 1500);
    return () => {
      tween.kill();
      window.clearTimeout(timer);
    };
  }, [width]);

  return (
    <span className="meter">
      <i ref={ref} style={{ background: color }} />
    </span>
  );
}
