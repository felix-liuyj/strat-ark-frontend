import { Navigate, Route, Routes } from "react-router-dom";
import { lazy, Suspense, type ReactNode } from "react";
import { AppShell } from "@/shell/AppShell";
import { useAuth } from "@/auth/auth";

const HomePage = lazy(() => import("@/pages/home/HomePage").then((m) => ({ default: m.HomePage })));
const LoginPage = lazy(() => import("@/pages/login/LoginPage").then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import("@/pages/login/RegisterPage").then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() =>
  import("@/pages/login/ForgotPasswordPage").then((m) => ({ default: m.ForgotPasswordPage })),
);
const OAuthCallbackPage = lazy(() => import("@/pages/oauth/OAuthCallbackPage").then((m) => ({ default: m.OAuthCallbackPage })));
const PricingPage = lazy(() => import("@/pages/pricing/PricingPage").then((m) => ({ default: m.PricingPage })));
const Placeholder = lazy(() => import("@/pages/Placeholder").then((m) => ({ default: m.Placeholder })));
const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const MarketPage = lazy(() => import("@/pages/market/MarketPage").then((m) => ({ default: m.MarketPage })));
const MarketDetailPage = lazy(() => import("@/pages/market-detail/MarketDetailPage").then((m) => ({ default: m.MarketDetailPage })));
const AiResearchPage = lazy(() => import("@/pages/ai-research/AiResearchPage").then((m) => ({ default: m.AiResearchPage })));
const SignalCenterPage = lazy(() => import("@/pages/signals/SignalCenterPage").then((m) => ({ default: m.SignalCenterPage })));
const StrategyLabPage = lazy(() => import("@/pages/strategy/StrategyLabPage").then((m) => ({ default: m.StrategyLabPage })));
const BacktestPage = lazy(() => import("@/pages/backtest/BacktestPage").then((m) => ({ default: m.BacktestPage })));
const BotsPage = lazy(() => import("@/pages/bots/BotsPage").then((m) => ({ default: m.BotsPage })));
const BotDetailPage = lazy(() => import("@/pages/bot-detail/BotDetailPage").then((m) => ({ default: m.BotDetailPage })));
const BotWizardPage = lazy(() => import("@/pages/bot-wizard/BotWizardPage").then((m) => ({ default: m.BotWizardPage })));
const TradesPage = lazy(() => import("@/pages/trades/TradesPage").then((m) => ({ default: m.TradesPage })));
const RiskCenterPage = lazy(() => import("@/pages/risk/RiskCenterPage").then((m) => ({ default: m.RiskCenterPage })));
const ExchangeAccountsPage = lazy(() => import("@/pages/exchanges/ExchangeAccountsPage").then((m) => ({ default: m.ExchangeAccountsPage })));
const EngineManagementPage = lazy(() => import("@/pages/engine-management/EngineManagementPage").then((m) => ({ default: m.EngineManagementPage })));
const AuditLogPage = lazy(() => import("@/pages/audit/AuditLogPage").then((m) => ({ default: m.AuditLogPage })));
const NotificationsPage = lazy(() => import("@/pages/notifications/NotificationsPage").then((m) => ({ default: m.NotificationsPage })));
const SettingsPage = lazy(() => import("@/pages/settings/SettingsPage").then((m) => ({ default: m.SettingsPage })));
const UserCenterPage = lazy(() => import("@/pages/user/UserCenterPage").then((m) => ({ default: m.UserCenterPage })));

/** 管理员路由守卫：非管理员（普通 / 订阅用户）访问 /audit、/engines 时重定向。 */
function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  return isAdmin ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

export function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        {/* 独立页：无侧栏/顶栏 */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/callback" element={<OAuthCallbackPage />} />

        {/* 应用骨架内的所有模块 */}
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/market" element={<MarketPage />} />
          <Route path="/market-detail" element={<MarketDetailPage />} />
          <Route path="/ai-research" element={<AiResearchPage />} />
          <Route path="/signals" element={<SignalCenterPage />} />
          <Route path="/strategy" element={<StrategyLabPage />} />
          <Route path="/backtest" element={<BacktestPage />} />
          <Route path="/bots" element={<BotsPage />} />
          <Route path="/bot-detail" element={<BotDetailPage />} />
          <Route path="/bot-wizard" element={<BotWizardPage />} />
          <Route path="/trades" element={<TradesPage />} />
          <Route path="/risk" element={<RiskCenterPage />} />
          <Route path="/exchanges" element={<ExchangeAccountsPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/engines" element={<RequireAdmin><EngineManagementPage /></RequireAdmin>} />
          <Route path="/audit" element={<RequireAdmin><AuditLogPage /></RequireAdmin>} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/user" element={<UserCenterPage />} />
          <Route path="*" element={<Placeholder titleKey="placeholder.notFound" />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
