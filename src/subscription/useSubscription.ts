import { useUI } from "@/ui/UIProvider";
import { useAuth, type Plan } from "@/auth/auth";
import { t } from "@/i18n/i18n";
import { PLAN_ORDER } from "@/subscription/plans";
import { cancelSubscription, createCheckout, openBillingPortal } from "@/api/subscription";
import type { BillingCycle } from "@/types/subscription";

/**
 * 订阅操作：切换套餐 / 取消订阅。
 * 已接 Stripe 托管页：切换走 /subscription/checkout（mode=checkout 跳转 checkoutUrl，
 * mode=applied 即时生效），取消优先走 /subscription/portal 客户门户、不可用则回退 mock 取消。
 */
export function useSubscription() {
  const ui = useUI();
  const { user, refreshProfile } = useAuth();
  const currentPlan: Plan = user?.plan ?? "free";

  /** mock 取消流程：确认弹窗 + /subscription/cancel + 刷新 + toast（Stripe 不可用时回退）。 */
  const cancelViaMock = () => {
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

  /** 取消订阅：优先客户门户跳转；门户不可用（未启用 Stripe / 无客户）回退 mock 取消。 */
  const cancel = () => {
    void (async () => {
      try {
        const { portalUrl } = await openBillingPortal();
        ui.toast(t("subscription.portalOpening"), "ok");
        window.location.assign(portalUrl);
      } catch {
        cancelViaMock();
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
              ui.toast(t("subscription.redirecting"), "ok");
              window.location.assign(result.checkoutUrl);
              return;
            }
            await refreshProfile();
            ui.toast(`${t("subscription.switchedTo")} ${targetName}`, "ok");
          } catch (err) {
            ui.toast(err instanceof Error ? err.message : t("subscription.changeFailed"), "danger");
          }
        })();
      },
    });
  };

  return { user, plan: currentPlan, changeTo, cancel };
}
