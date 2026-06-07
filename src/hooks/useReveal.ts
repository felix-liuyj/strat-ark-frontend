import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { RefObject } from "react";

/**
 * 复刻 app.js 的入场动画：作用域内 [data-rise] 元素按 data-order 排序，
 * y 从 18 到 0 / opacity 从 0 到 1，stagger 0.06，duration 0.5。reduced-motion 时直接可见。
 *
 * 关键：复刻设计稿 app.js 的「节流 rAF 安全兜底」；浏览器在非可见标签页会
 * 节流 requestAnimationFrame，导致 GSAP ticker 冻结、tween 卡在中途，内容停留在
 * opacity 接近 0 永不显示。设计稿用 setTimeout（不依赖 ticker）+ `gsap.ticker.frame < 6`
 * 判定卡顿后强制落到最终态。这里逐一对齐，确保任何环境下内容都不会卡在隐藏态。
 */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const rises = Array.from(root.querySelectorAll<HTMLElement>("[data-rise]")).sort(
        (a, b) => (Number(a.dataset.order) || 0) - (Number(b.dataset.order) || 0),
      );
      if (!rises.length) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(rises, { opacity: 1, y: 0 });
        return;
      }

      const tween = gsap.fromTo(
        rises,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, delay: 0.05 },
      );

      // 安全兜底：rAF 被节流（ticker 几乎不前进）时，强制落到最终态。
      const force = () => {
        if (gsap.ticker.frame < 6) {
          tween.kill();
          gsap.set(rises, { opacity: 1, y: 0 });
        }
      };
      const timer = window.setTimeout(force, 1500);
      const onLoad = () => window.setTimeout(force, 400);
      window.addEventListener("load", onLoad, { once: true });

      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("load", onLoad);
      };
    },
    { scope: scope as RefObject<HTMLElement> },
  );
}
