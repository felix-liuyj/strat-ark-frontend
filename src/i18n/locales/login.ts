/* =========================================================================
   登录页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同 key 文案，互不引用。
   账号身份标签经 accountTagline() 返回 common.tagline.* key，不在此登记。
   见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    "login.eyebrow": "AI 加密交易平台",
    "login.heroTitle1": "以 AI 投研与量化策略，",
    "login.heroTitle2": "稳健穿越加密市场",
    "login.heroSub": "集成多智能体市场分析、策略回测、交易机器人与风控中心，为加密资产交易提供从研究到执行的一体化平台。",
    "login.point.ai": "AI 投研",
    "login.point.strategy": "量化策略",
    "login.point.execution": "交易执行",
    "login.point.risk": "风险控制",
    "login.backHome": "返回官网",
    "login.welcome": "欢迎回来",
    "login.subtitle": "登录以进入你的交易控制台。",
    "login.emailLogin": "或使用邮箱登录",
    "login.email": "邮箱",
    "login.password": "密码",
    "login.remember": "记住我",
    "login.forgot": "忘记密码？",
    "login.submit": "登录并进入控制台",
    "login.submitting": "登录中…",
    "login.failed": "登录失败，请检查邮箱与密码",
    "login.noAccount": "还没有账户？",
    "login.trial": "申请试用",
    "login.demoAccounts": "演示账号 · 一键登录",
    "login.riskNote":
      "加密资产交易具有较高风险。本平台提供 AI 投研、回测与风控工具，不构成投资建议，也不保证收益。API 密钥加密存储、不明文显示。",
  },
  en: {
    "login.eyebrow": "AI Crypto Trading Platform",
    "login.heroTitle1": "AI research and quant strategy",
    "login.heroTitle2": "for disciplined crypto trading",
    "login.heroSub":
      "Multi-agent market research, strategy backtesting, trading bots and risk control in one platform from research to execution.",
    "login.point.ai": "AI Research",
    "login.point.strategy": "Quant Strategy",
    "login.point.execution": "Trading Execution",
    "login.point.risk": "Risk Control",
    "login.backHome": "Back to site",
    "login.welcome": "Welcome back",
    "login.subtitle": "Sign in to enter your trading console.",
    "login.emailLogin": "Or sign in with email",
    "login.email": "Email",
    "login.password": "Password",
    "login.remember": "Remember me",
    "login.forgot": "Forgot password?",
    "login.submit": "Sign in and open console",
    "login.submitting": "Signing in…",
    "login.failed": "Sign-in failed, check email and password",
    "login.noAccount": "No account yet?",
    "login.trial": "Request trial",
    "login.demoAccounts": "Demo accounts · one-click sign-in",
    "login.riskNote":
      "Crypto trading is high risk. This platform provides AI research, backtesting and risk-control tools, but does not provide investment advice or guarantee returns. API keys are encrypted and never shown in plaintext.",
  },
} as const;
