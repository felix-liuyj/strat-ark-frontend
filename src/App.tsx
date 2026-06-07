import { Navigate, Route, Routes } from "react-router-dom";
import type { ReactNode } from "react";
import { AppShell } from "@/shell/AppShell";
import { useAuth } from "@/auth/auth";
import { HomePage } from "@/pages/home/HomePage";
import { PricingPage } from "@/pages/pricing/PricingPage";
import { Placeholder } from "@/pages/Placeholder";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { MarketPage } from "@/pages/market/MarketPage";
import { MarketDetailPage } from "@/pages/market-detail/MarketDetailPage";
import { AiResearchPage } from "@/pages/ai-research/AiResearchPage";
import { SignalCenterPage } from "@/pages/signals/SignalCenterPage";
import { StrategyLabPage } from "@/pages/strategy/StrategyLabPage";
import { BacktestPage } from "@/pages/backtest/BacktestPage";
import { BotsPage } from "@/pages/bots/BotsPage";
import { BotDetailPage } from "@/pages/bot-detail/BotDetailPage";
import { BotWizardPage } from "@/pages/bot-wizard/BotWizardPage";
import { TradesPage } from "@/pages/trades/TradesPage";
import { RiskCenterPage } from "@/pages/risk/RiskCenterPage";
import { ExchangeAccountsPage } from "@/pages/exchanges/ExchangeAccountsPage";
import { EngineManagementPage } from "@/pages/engine-management/EngineManagementPage";
import { AuditLogPage } from "@/pages/audit/AuditLogPage";
import { NotificationsPage } from "@/pages/notifications/NotificationsPage";
import { SettingsPage } from "@/pages/settings/SettingsPage";
import { UserCenterPage } from "@/pages/user/UserCenterPage";
import { LoginPage } from "@/pages/login/LoginPage";

/** 管理员路由守卫：非管理员（普通 / 订阅用户）访问 /audit、/engines 时重定向。 */
function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  return isAdmin ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

export function App() {
  return (
    <Routes>
      {/* 独立页：无侧栏/顶栏 */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />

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
        <Route path="*" element={<Placeholder title="未找到 Not Found" />} />
      </Route>
    </Routes>
  );
}
