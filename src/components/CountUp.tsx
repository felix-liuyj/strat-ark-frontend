import { useEffect, useRef } from "react";
import gsap from "gsap";

export interface CountUpProps {
  value: number;
  dec?: number;
  comma?: boolean;
  pre?: string;
  suf?: string;
}

function formatValue(v: number, { dec = 0, comma = false, pre = "", suf = "" }: CountUpProps): string {
  const body = comma
    ? Number(v).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec })
    : v.toFixed(dec);
  return `${pre}${body}${suf}`;
}

/** 数字滚动计数（对应设计稿 [data-count]）。从 0 到 value，1.2s，power2.out。 */
export function CountUp(props: CountUpProps) {
  const { value, dec = 0, comma = false, pre = "", suf = "" } = props;
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = formatValue(value, props);
      return;
    }
    const obj = { v: 0 };
    const tween = gsap.to(obj, {
      v: value,
      duration: 1.2,
      delay: 0.2,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = formatValue(obj.v, props);
      },
    });
    // 安全兜底：rAF 被节流（ticker 几乎不前进）时，数字会卡在 0，直接落到最终值。
    const timer = window.setTimeout(() => {
      if (gsap.ticker.frame < 6) {
        tween.kill();
        el.textContent = formatValue(value, props);
      }
    }, 1500);
    return () => {
      tween.kill();
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, dec, comma, pre, suf]);

  return <span ref={ref}>{formatValue(0, props)}</span>;
}
