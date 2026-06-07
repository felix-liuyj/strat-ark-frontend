import { Fragment } from "react";
import { Link } from "react-router-dom";
import { AIR_AGENTS, AIR_LIST, AIR_ZONES, ARCH_NODES, FLOW_STEPS, SAFETY_CARDS, VALUE_CARDS } from "@/pages/home/data";
import { HomeIcon } from "@/pages/home/icons";

/** 核心价值：4 张价值卡（悬停上浮）。 */
export function ValueSection() {
  return (
    <section className="section value">
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow" data-reveal>
            Core Value · 核心价值
          </span>
          <h2 className="sec-title" data-reveal>
            系统化决策，而非情绪化投机
          </h2>
          <p className="sec-sub" data-reveal>
            策舟不强调短期暴利，而强调策略纪律、风险控制与可审计的 AI 辅助判断。
          </p>
        </div>
        <div className="value-grid">
          {VALUE_CARDS.map((c) => (
            <article className="panel value-card" data-stagger key={c.title}>
              <div className={`vc-ico ${c.iconClass}`}>
                <HomeIcon name={c.icon} />
              </div>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** 运行流程：6 步进度条（滚动 scrub 填充 + 步骤点亮）。 */
export function FlowSection() {
  return (
    <section className="section flow" id="flow">
      <div className="grid-bg" />
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow" data-reveal>
            How it works · 运行流程
          </span>
          <h2 className="sec-title" data-reveal>
            AI 负责分析，策略负责执行，风控负责拦截
          </h2>
          <p className="sec-sub" data-reveal>
            用户始终保留授权权：默认 Dry-run，实盘需强确认。
          </p>
        </div>
        <div className="flow-track">
          <div className="flow-line">
            <span className="flow-line-fill" />
          </div>
          <div className="flow-steps">
            {FLOW_STEPS.map((s) => (
              <div className="flow-step" data-step key={s.n}>
                <span className="fs-n">{s.n}</span>
                <b>{s.title}</b>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** AI Research Room 高亮：结构化报告卡（信心环 + 入场区间 + agents）。 */
export function AiRoomSection() {
  return (
    <section className="section airoom">
      <div className="container airoom-inner">
        <div className="airoom-copy">
          <span className="eyebrow" data-reveal>
            AI Research Room
          </span>
          <h2 className="sec-title" data-reveal>
            不是聊天窗口，
            <br />
            而是结构化投研会议室
          </h2>
          <p className="sec-sub" data-reveal>
            八类智能体分别从市场结构、技术面、情绪面、多空观点与风险维度协作，最终汇聚为可读、可审计的结构化报告。
          </p>
          <ul className="air-list">
            {AIR_LIST.map((t) => (
              <li data-stagger key={t}>
                <span className="check">
                  <HomeIcon name="check" strokeWidth={2.6} />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <Link className="btn btn-ghost" to="/ai-research" data-reveal>
            打开 AI Research Room <span className="arr">→</span>
          </Link>
        </div>
        <div className="airoom-vis" data-reveal>
          <div className="panel air-report">
            <div className="air-rhead">
              <div>
                <span className="mono tiny muted">BTC/USDT · 1H</span>
                <div className="air-decision">
                  Watch <span className="muted">综合建议</span>
                </div>
              </div>
              <div className="air-conf">
                <svg viewBox="0 0 44 44" className="conf-ring">
                  <circle cx="22" cy="22" r="18" stroke="rgba(148,163,184,.18)" strokeWidth="4" fill="none" />
                  <circle
                    className="conf-arc"
                    cx="22"
                    cy="22"
                    r="18"
                    stroke="#5EEAD4"
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray="113"
                    strokeDashoffset="113"
                    transform="rotate(-90 22 22)"
                  />
                </svg>
                <span className="conf-num mono">72%</span>
              </div>
            </div>
            <div className="air-zones">
              {AIR_ZONES.map((z) => (
                <div className="zone" key={z.label}>
                  <span>{z.label}</span>
                  <b className={`mono ${z.tone ?? ""}`.trim()}>{z.value}</b>
                </div>
              ))}
            </div>
            <div className="air-agents">
              {AIR_AGENTS.map((a) => (
                <div className="agent" data-agent key={a.name}>
                  <span className="ag-dot" style={{ background: a.color }} />
                  {a.name}
                  <small>{a.note}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** 风险优先：4 张风控卡 + Dry-run / Live 对照。 */
export function SafetySection() {
  return (
    <section className="section safety" id="safety">
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow" data-reveal style={{ color: "var(--warn)" }}>
            Risk First · 风险优先
          </span>
          <h2 className="sec-title" data-reveal>
            把风险约束置于收益追求之前
          </h2>
          <p className="sec-sub" data-reveal>
            实盘交易必须显著区分 Dry-run 与 Live Mode，关键操作前进行二次确认。
          </p>
        </div>
        <div className="safety-grid">
          {SAFETY_CARDS.map((c) => (
            <div className="panel safety-card" data-stagger key={c.title}>
              <div className="sc-ico">
                <HomeIcon name={c.icon} strokeWidth={1.8} />
              </div>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
            </div>
          ))}
        </div>
        <div className="dryvslive" data-reveal>
          <div className="dvl dvl-dry">
            <span className="badge badge-dry">
              <span className="dot" />
              Dry-run · 模拟盘
            </span>
            <p>无真实资金风险，自由验证策略与执行链路。</p>
          </div>
          <div className="dvl-arrow">需通过风控 + 人工授权 →</div>
          <div className="dvl dvl-live">
            <span className="badge badge-live">
              <span className="dot" />
              Live Mode · 实盘
            </span>
            <p>红色风险标识、风险声明、紧急停止全程在场。</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** 技术架构：Freqtrade + TradingAgents + FastAPI + React UI。 */
export function ArchSection() {
  return (
    <section className="section arch" id="arch">
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow" data-reveal>
            Architecture · 技术架构
          </span>
          <h2 className="sec-title" data-reveal>
            成熟引擎 + AI 投研 + 统一中台
          </h2>
        </div>
        <div className="arch-row">
          {ARCH_NODES.map((n, i) => (
            <Fragment key={n.name}>
              <div className="arch-node panel" data-stagger>
                <span className="an-tag">{n.tag}</span>
                <b>{n.name}</b>
                <p>{n.desc}</p>
              </div>
              {i < ARCH_NODES.length - 1 && <div className="arch-plus">+</div>}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

/** 结尾 CTA：行动召唤 + 风险声明条。 */
export function CtaSection() {
  return (
    <section className="section cta">
      <div className="cta-glow" />
      <div className="container cta-inner panel" data-reveal>
        <h2 className="cta-title">以策略为舟，穿越市场周期</h2>
        <p className="cta-sub">从市场分析、策略验证到模拟盘与实盘执行的一体化工具，现在开始。</p>
        <div className="cta-actions">
          <Link className="btn btn-primary" to="/dashboard">
            进入控制台 <span className="arr">→</span>
          </Link>
          <Link className="btn btn-ghost" to="/login">
            申请试用
          </Link>
        </div>
        <div className="risk-strip cta-risk">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">
            加密资产交易具有较高风险。策舟 StratArk 提供 AI 投研、策略回测、交易自动化与风险控制工具，但不构成任何投资建议，也不保证收益结果。用户应根据自身风险承受能力审慎使用。
          </p>
        </div>
      </div>
    </section>
  );
}
