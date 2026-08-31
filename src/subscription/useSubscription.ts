import { useUI } from "@/ui/UIProvider";
import { useAuth, type Plan } from "@/auth/auth";
import { t } from "@/i18n/i18n";
import { PLAN_ORDER } from "@/subscription/plans";
import { resolveStripeHostedUrl } from "@/subscription/stripe-url";
import { cancelSubscription, createCheckout, openBillingPortal } from "@/api/subscription";
import type { BillingCycle } from "@/types/subscription";

/**
 * 订阅操作：切换套餐 / 取消订阅。
 * 已接 Stripe 托管页：切换走 /subscription/checkout 跳转 checkoutUrl；
 * 取消优先走 /subscription/portal 客户门户，门户不可用时走后端取消接口处理历史本地订阅。
 */
export function useSubscription() {
  const ui = useUI();
  const { user, refreshProfile } = useAuth();
  const currentPlan: Plan = user?.plan ?? "free";

  /** 本地取消流程：确认弹窗 + /subscription/cancel + 刷新 + toast。 */
  const cancelLocally = () => {
    ui.confirm({
      title: t("subscription.cancelPlan"),
      body: t("subscription.cancelBody"),
      okText: t("subscription.cancelPlan"),
      danger: true,
      onConfirm: () => {
        void (async () => {
          try {
            await cancelSubscription();
            await refreshProfile();
            ui.toast(t("subscription.cancelledToast"), "danger");
          } catch (err) {
            ui.toast(err instanceof Error ? err.message : t("subscription.changeFailed"), "danger");
          }
        })();
      },
    });
  };

  /** 取消订阅：优先客户门户跳转；门户不可用时调用后端取消接口。 */
  const cancel = () => {
    void (async () => {
      try {
        const { portalUrl } = await openBillingPortal();
        const targetUrl = resolveStripeHostedUrl(portalUrl);
        if (!targetUrl) throw new Error(t("subscription.invalidHostedUrl"));
        ui.toast(t("subscription.portalOpening"), "ok");
        window.location.assign(targetUrl);
      } catch {
        cancelLocally();
      }
    })();
  };

  /** 切换到目标套餐（升级或降级；free 走取消逻辑）。 */
  const changeTo = (target: Plan, billingCycle: BillingCycle = "monthly") => {
    if (target === currentPlan) {
      ui.toast(t("subscription.alreadyCurrent"), "ok");
      return;
    }
    if (target === "free") {
      cancel();
      return;
    }
    const up = PLAN_ORDER[target] > PLAN_ORDER[currentPlan];
    // 套餐名 i18n key 遵循 subscription.plan.{code} 约定，与后端套餐目录一致。
    const targetName = t(`subscription.plan.${target}`);
    ui.confirm({
      title: `${up ? t("subscription.upgrade") : t("subscription.downgrade")} · ${targetName}`,
      body: t("subscription.changeBody"),
      okText: t("common.confirm"),
      onConfirm: () => {
        void (async () => {
          try {
            const result = await createCheckout({ targetPlan: target, billingCycle });
            if (result.mode === "checkout" && result.checkoutUrl) {
              const targetUrl = resolveStripeHostedUrl(result.checkoutUrl);
              if (!targetUrl) throw new Error(t("subscription.invalidHostedUrl"));
              ui.toast(t("subscription.redirecting"), "ok");
              window.location.assign(targetUrl);
              return;
            }
            throw new Error(t("subscription.checkoutUnavailable"));
          } catch (err) {
            ui.toast(err instanceof Error ? err.message : t("subscription.changeFailed"), "danger");
          }
        })();
      },
    });
  };

  return { user, plan: currentPlan, changeTo, cancel };
}
