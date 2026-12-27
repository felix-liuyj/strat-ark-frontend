import { useRef, useState } from "react";
import { useUI } from "@/ui/UIProvider";
import { useAuth, type Plan } from "@/auth/auth";
import { useT } from "@/i18n/i18n";
import { PLAN_ORDER } from "@/subscription/plans";
import { resolveStripeHostedUrl } from "@/subscription/stripe-url";
import { cancelSubscription, createCheckout, getSubscription, openBillingPortal } from "@/api/subscription";
import type { BillingCycle } from "@/types/subscription";

/** 免费账户首次开通走 Checkout，现有订阅在客户门户管理，避免重复扣费。 */
export function useSubscription(afterCancel?: () => void) {
  const ui = useUI();
  const t = useT();
  const { user, refreshProfile } = useAuth();
  const currentPlan: Plan = user?.plan ?? "free";
  const busy = useRef(false);
  const [pending, setPending] = useState(false);

  const redirect = async (load: () => Promise<string | null>) => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    try {
      const url = resolveStripeHostedUrl(await load());
      if (!url) throw new Error(t("subscription.invalidHostedUrl"));
      window.location.assign(url);
    } finally {
      busy.current = false;
      setPending(false);
    }
  };
  const openPortal = () => redirect(async () => (await openBillingPortal()).portalUrl);
  const cancel = (portal: boolean) => {
    if (portal) {
      void openPortal().catch(() => ui.toast(t("subscription.portalFailed"), "danger"));
      return;
    }
    ui.confirm({
      title: t("subscription.cancelPlan"),
      body: t("subscription.cancelBody"),
      okText: t("subscription.cancelPlan"),
      danger: true,
      onConfirm: async () => {
        try {
          await cancelSubscription();
          const latest = await getSubscription();
          if (latest.planCode !== "free") throw new Error();
          await refreshProfile();
          ui.toast(t("subscription.cancelledToast"), "ok");
        } catch {
          ui.toast(t("subscription.verifyStatus"), "warn");
        } finally {
          afterCancel?.();
        }
      },
    });
  };

  const changeTo = (target: Plan, billingCycle: BillingCycle = "monthly") => {
    if (target === currentPlan) return;
    const up = PLAN_ORDER[target] > PLAN_ORDER[currentPlan];
    const portal = currentPlan !== "free";
    ui.confirm({
      title: t(up ? "subscription.upgrade" : "subscription.downgrade") + " · " + t(`subscription.plan.${target}`),
      body: t(portal ? "subscription.portalChange" : "subscription.changeBody"),
      okText: t(portal ? "subscription.manageBilling" : "common.confirm"),
      onConfirm: async () => {
        try {
          if (portal) return await openPortal();
          await redirect(async () => (await createCheckout({ targetPlan: target, billingCycle })).checkoutUrl);
        } catch (err) {
          ui.toast(err instanceof Error ? err.message : t("subscription.changeFailed"), "danger");
          throw err;
        }
      },
    });
  };
  return { changeTo, cancel, pending };
}
