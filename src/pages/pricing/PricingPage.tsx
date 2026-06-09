import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useT } from "@/i18n/i18n";
import { useUI } from "@/ui/UIProvider";
import { useAuth } from "@/auth/auth";
import { useSubscription } from "@/subscription/useSubscription";
import { PLAN_ORDER } from "@/subscription/plans";
import { listPlans } from "@/api/subscription";
import type { Plan } from "@/types/subscription";
import "@/pages/pricing/pricing.css";

type Billing = "monthly" | "yearly";

function CheckIcon() {
  return (
    <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}>
      <path d="M5 12l4 4L19 7" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M9 18l6-6-6-6M3 12h12" />
    </svg>
  );
}

function PriceCard({ plan, billing }: { plan: Plan; billing: Billing }) {
  const t = useT();
  const { user } = useAuth();
  const { changeTo } = useSubscription();
  if (!user) return null;
  const isCurrent = plan.id === user.plan;
  const isUp = PLAN_ORDER[plan.id] > PLAN_ORDER[user.plan];
  const perMonth = billing === "yearly" ? plan.priceYearlyPerMonth : plan.priceMonthly;

  const ctaLabel = isCurrent
    ? t("pricing.currentPlan")
    : plan.id === "free"
      ? t("subscription.downgrade")
      : isUp
        ? t("subscription.upgrade")
        : t("subscription.downgrade");

  return (
    <div className={`panel price-card ${plan.highlight ? "is-pop" : ""} ${isCurrent ? "is-current" : ""}`} data-stagger>
      {plan.highlight && <span className="pc-tag">{t("pricing.popular")}</span>}
      <div className="pc-name">{t(plan.name)}</div>
      <div className="pc-tagline">{t(plan.tagline)}</div>
      <div className="pc-price">
        <span className="pc-cur">$</span>
        <span className="pc-amt mono">{perMonth}</span>
        <span className="pc-per">/ {t("pricing.perMonth")}</span>
      </div>
      <div className="pc-bill tiny muted">
        {plan.id === "free"
          ? t("pricing.freeForever")
          : billing === "yearly"
            ? t("pricing.billedYearly")
            : t("pricing.billedMonthly")}
      </div>
      <button
        className={`btn ${isCurrent ? "btn-ghost" : isUp ? "btn-primary" : "btn-ghost"} pc-cta`}
        disabled={isCurrent}
        onClick={() => changeTo(plan.id, billing)}
      >
        {ctaLabel}
        {!isCurrent && isUp && <span className="arr"><ArrowRightIcon /></span>}
      </button>
      <div className="pc-feats">
        {plan.features.map((f) => (
          <div className="pc-feat" key={f}>
            <span className="pc-check">
              <CheckIcon />
            </span>
            {t(f)}
          </div>
        ))}
      </div>
    </div>
  );
}

/** 订阅定价页：套餐取自 /plans，月/年切换 + 升级/降级（经 useSubscription）。 */
export function PricingPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();
  const ui = useUI();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [billing, setBilling] = useState<Billing>("monthly");
  const { data: plans, loading, error } = useApi<Plan[]>(() => listPlans(), []);
  const orderedPlans = [...(plans ?? [])].sort((a, b) => PLAN_ORDER[a.id] - PLAN_ORDER[b.id]);

  // Stripe 结账取消回跳 /pricing?billing=cancel：提示后清除该 query，避免刷新重复提示。
  const billingHandled = useRef(false);
  useEffect(() => {
    if (billingHandled.current) return;
    if (searchParams.get("billing") !== "cancel") return;
    billingHandled.current = true;
    ui.toast(t("subscription.checkoutCanceled"), "warn");
    navigate("/pricing", { replace: true });
  }, [searchParams, ui, t, navigate]);

  return (
    <>
      <Topbar title={`${t("pricing.title")} Pricing`} subtitle={t("pricing.subtitle")} />
      <div className="content pg-pricing" ref={contentRef}>
        <div className="pricing-top" data-rise data-order={0}>
          <div className="billing-toggle" role="tablist">
            <button className={billing === "monthly" ? "on" : ""} onClick={() => setBilling("monthly")}>
              {t("pricing.toggleMonthly")}
            </button>
            <button className={billing === "yearly" ? "on" : ""} onClick={() => setBilling("yearly")}>
              {t("pricing.toggleYearly")} <span className="bt-save">{t("pricing.save2Months")}</span>
            </button>
          </div>
        </div>
        {loading && (
          <div className="panel panel-pad" data-rise data-order={1}>
            {t("common.loading")}
          </div>
        )}
        {error && !loading && (
          <div className="panel panel-pad neg" data-rise data-order={1}>
            {error}
          </div>
        )}
        {plans && !loading && (
          <div className="pricing-grid" data-rise data-order={1}>
            {orderedPlans.map((p) => (
              <PriceCard key={p.id} plan={p} billing={billing} />
            ))}
          </div>
        )}
        <div className="risk-strip pricing-risk" data-rise data-order={2}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">{t("pricing.demoNotice")}</p>
        </div>
      </div>
    </>
  );
}
