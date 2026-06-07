import { useUI } from "@/ui/UIProvider";
import { useAuth, type Plan } from "@/auth/auth";
import { t } from "@/i18n/i18n";
import { PLAN_ORDER, planById } from "@/subscription/plans";

/**
 * 订阅模拟操作（无真实支付）：切换套餐 / 取消订阅。
 * 全部走确认弹窗 + setPlan(mock) + toast，文案经 t() 双语。
 */
export function useSubscription() {
  const ui = useUI();
  const { user, setPlan } = useAuth();

  /** 切换到目标套餐（升级或降级；free 走取消逻辑）。 */
  const changeTo = (target: Plan) => {
    if (target === user.plan) {
      ui.toast(t("subscription.alreadyCurrent"), "ok");
      return;
    }
    if (target === "free") {
      cancel();
      return;
    }
    const up = PLAN_ORDER[target] > PLAN_ORDER[user.plan];
    ui.confirm({
      title: `${up ? t("subscription.upgrade") : t("subscription.downgrade")} · ${t(planById(target).name)}`,
      body: t("subscription.changeBody"),
      okText: t("common.confirm"),
      onConfirm: () => {
        setPlan(target);
        ui.toast(`${t("subscription.switchedTo")} ${t(planById(target).name)}`, "ok");
      },
    });
  };

  /** 取消订阅 → 降级为免费版。 */
  const cancel = () => {
    ui.confirm({
      title: t("subscription.cancelPlan"),
      body: t("subscription.cancelBody"),
      okText: t("subscription.cancelPlan"),
      danger: true,
      onConfirm: () => {
        setPlan("free");
        ui.toast(t("subscription.cancelledToast"), "danger");
      },
    });
  };

  return { user, plan: user.plan, changeTo, cancel };
}
