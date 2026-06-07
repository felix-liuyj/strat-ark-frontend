import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

const CONF = 0.72; // AI 报告信心环：113 * (1 - 0.72)
const ARC_LEN = 113;

/**
 * 官网首页动效层（1:1 复刻 js/site.js 的 GSAP + ScrollTrigger 编排）：
 * hero 入场时间线、星空、权益曲线描边、浮动卡片、计数、各区块 reveal、
 * 流程 scrub 进度条、AI 报告信心环。所有元素经作用域 ref 查询，确保只作用于本页。
 *
 * 含设计稿同款「节流 rAF 安全兜底」：非可见标签页 rAF 被节流时 GSAP ticker 冻结，
 * reveal 元素会卡在 opacity:0；用 setTimeout（不依赖 ticker）+ ticker.frame 判定后
 * 强制落到最终态。参见 [[gsap-entrance-safety-net]]。
 */
export function useHomeMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      gsap.registerPlugin(ScrollTrigger);

      const q = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));
      const one = <T extends Element>(sel: string) => root.querySelector<T>(sel);
      const reveals = "[data-reveal],[data-stagger],[data-step],[data-agent]";

      const line = one<SVGPathElement>(".hv-line");
      const area = one<SVGPathElement>(".hv-area");
      const dot = one<SVGCircleElement>(".hv-dot");
      const arc = one<SVGCircleElement>(".conf-arc");
      const nav = one<HTMLElement>(".nav");
      const chips = q(".float-chip");

      const setCounts = () =>
        q("[data-count]").forEach((el) => {
          const end = parseFloat(el.dataset.count || "0");
          el.textContent = el.dataset.fmt === "comma" ? Math.round(end).toLocaleString("en-US") : String(Math.round(end));
        });

      /* ---------- reduced motion：直接展示最终态 ---------- */
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        q(reveals).forEach((el) => gsap.set(el, { opacity: 1, x: 0, y: 0 }));
        if (line) line.style.strokeDashoffset = "0";
        if (arc) arc.style.strokeDashoffset = String(ARC_LEN * (1 - CONF));
        setCounts();
        return;
      }

      gsap.defaults({ ease: "power3.out" });

      /* ---------- hero 星空 ---------- */
      const starHost = one<HTMLElement>(".hero-stars");
      const stars: HTMLElement[] = [];
      if (starHost) {
        starHost.innerHTML = "";
        for (let i = 0; i < 26; i++) {
          const s = document.createElement("span");
          s.style.left = Math.random() * 100 + "%";
          s.style.top = Math.random() * 100 + "%";
          s.style.transform = `scale(${0.5 + Math.random() * 1.6})`;
          starHost.appendChild(s);
          stars.push(s);
          gsap.to(s, { opacity: gsap.utils.random(0.15, 0.7), duration: gsap.utils.random(1.4, 3.2), repeat: -1, yoyo: true, delay: Math.random() * 2, ease: "sine.inOut" });
          gsap.to(s, { y: gsap.utils.random(-14, 14), x: gsap.utils.random(-10, 10), duration: gsap.utils.random(6, 12), repeat: -1, yoyo: true, ease: "sine.inOut" });
        }
      }

      /* ---------- hero 入场时间线 ---------- */
      const heroReveals = q(".hero [data-reveal]");
      const tl = gsap.timeline({ delay: 0.15 });
      if (nav) tl.fromTo(nav, { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 });
      tl.fromTo(heroReveals, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.62, stagger: 0.09 }, "-=0.3");

      /* ---------- hero 权益曲线描边 ---------- */
      if (line) {
        const len = line.getTotalLength();
        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
        if (area) gsap.set(area, { opacity: 0 });
        if (dot) gsap.set(dot, { scale: 0, transformOrigin: "center" });
        tl.to(line, { strokeDashoffset: 0, duration: 1.5, ease: "power2.out" }, "-=0.4");
        if (area) tl.to(area, { opacity: 1, duration: 0.8 }, "-=1.1");
        if (dot) {
          tl.to(dot, { scale: 1, duration: 0.4, ease: "back.out(2)" }, "-=0.5");
          gsap.to(dot, { scale: 1.5, opacity: 0.4, duration: 1.4, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 2.2 });
        }
      }

      /* ---------- 浮动卡片 ---------- */
      if (chips.length) {
        gsap.fromTo(chips, { opacity: 0, scale: 0.85, y: 14 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, stagger: 0.15, delay: 1.1, ease: "back.out(1.6)" });
        const fc1 = one<HTMLElement>(".fc-1");
        const fc2 = one<HTMLElement>(".fc-2");
        if (fc1) gsap.to(fc1, { y: -10, duration: 3.4, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.8 });
        if (fc2) gsap.to(fc2, { y: 12, duration: 4.0, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.8 });
      }

      /* ---------- 计数 ---------- */
      const fmt = (el: HTMLElement, v: number) => {
        el.textContent = el.dataset.fmt === "comma" ? Math.round(v).toLocaleString("en-US") : String(Math.round(v));
      };
      q("[data-count]").forEach((el) => {
        const end = parseFloat(el.dataset.count || "0");
        const obj = { v: 0 };
        ScrollTrigger.create({ trigger: el, start: "top 95%", once: true, onEnter: () => gsap.to(obj, { v: end, duration: 1.4, ease: "power2.out", onUpdate: () => fmt(el, obj.v) }) });
      });

      /* ---------- 区块 reveal（非 hero） ---------- */
      q(".section").forEach((sec) => {
        if (sec.classList.contains("hero")) return;
        const items = Array.from(sec.querySelectorAll<HTMLElement>("[data-reveal]"));
        if (items.length) gsap.fromTo(items, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, scrollTrigger: { trigger: sec, start: "top 80%" } });
      });

      /* ---------- stagger 分组 ---------- */
      [".value-grid", ".safety-grid", ".arch-row", ".air-list"].forEach((sel) => {
        const grp = one<HTMLElement>(sel);
        if (!grp) return;
        const items = Array.from(grp.querySelectorAll<HTMLElement>("[data-stagger]"));
        if (items.length) gsap.fromTo(items, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, scrollTrigger: { trigger: grp, start: "top 82%" } });
      });

      /* ---------- 运行流程：进度填充 + 步骤点亮 ---------- */
      const fill = one<HTMLElement>(".flow-line-fill");
      const steps = q(".flow-step");
      const track = one<HTMLElement>(".flow-track");
      if (fill && steps.length && track) {
        gsap.fromTo(steps, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, scrollTrigger: { trigger: track, start: "top 78%" } });
        ScrollTrigger.create({
          trigger: track, start: "top 62%", end: "bottom 72%", scrub: 0.6,
          onUpdate: (self) => {
            gsap.set(fill, { right: 100 - self.progress * 100 + "%" });
            const active = Math.floor(self.progress * steps.length + 0.0001);
            steps.forEach((s, i) => s.classList.toggle("on", i <= active && self.progress > 0.02));
          },
        });
      }

      /* ---------- AI 报告：信心环 + 区间 + agents ---------- */
      const report = one<HTMLElement>(".air-report");
      if (arc && report) {
        ScrollTrigger.create({
          trigger: report, start: "top 78%", once: true,
          onEnter: () => {
            gsap.to(arc, { strokeDashoffset: ARC_LEN * (1 - CONF), duration: 1.2, ease: "power2.out" });
            gsap.fromTo(root.querySelectorAll(".air-zones .zone"), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, delay: 0.2 });
            gsap.fromTo(root.querySelectorAll("[data-agent]"), { x: 18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, stagger: 0.1, delay: 0.4 });
          },
        });
      }

      /* ---------- 安全兜底（节流 rAF） ---------- */
      const forceFinal = () => {
        q(reveals).forEach((el) => gsap.set(el, { opacity: 1, x: 0, y: 0 }));
        if (nav) gsap.set(nav, { opacity: 1, y: 0 });
        if (chips.length) gsap.set(chips, { opacity: 1, scale: 1, y: 0 });
        if (line) gsap.set(line, { strokeDashoffset: 0 });
        if (area) gsap.set(area, { opacity: 1 });
        if (dot) gsap.set(dot, { scale: 1, opacity: 1 });
        if (arc) gsap.set(arc, { strokeDashoffset: ARC_LEN * (1 - CONF) });
        setCounts();
        q(".flow-step").forEach((s) => s.classList.add("on"));
      };
      const timer = window.setTimeout(() => {
        if (gsap.ticker.frame < 6) forceFinal();
      }, 1600);
      const onLoad = () =>
        window.setTimeout(() => {
          if (gsap.ticker.frame < 6) forceFinal();
          ScrollTrigger.refresh();
        }, 400);
      window.addEventListener("load", onLoad, { once: true });

      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("load", onLoad);
        stars.forEach((s) => s.remove());
      };
    },
    { scope: scope as RefObject<HTMLElement> },
  );
}
