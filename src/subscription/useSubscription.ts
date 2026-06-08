import { useUI } from "@/ui/UIProvider";
import { useAuth, type Plan } from "@/auth/auth";
import { t } from "@/i18n/i18n";
import { PLAN_ORDER } from "@/subscription/plans";
import { cancelSubscription, changePlan } from "@/api/subscription";
import type { BillingCycle } from "@/types/subscription";

/**
 * 订阅操作：切换套餐 / 取消订阅。
 * 走确认弹窗 + 真实后端接口（/subscription/change、/subscription/cancel）+ 刷新档案 + toast。
 */
export function useSubscription() {
  const ui = useUI();
  const { user, refreshProfile } = useAuth();
  const currentPlan: Plan = user?.plan ?? "free";

  /** 取消订阅后降级为免费版。 */
  const cancel = () => {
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
            await changePlan({ targetPlan: target, billingCycle });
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
