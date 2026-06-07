/* =========================================================================
   登录页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同 key 文案，互不引用。
   账号身份标签经 accountTagline() 返回 common.tagline.* key，不在此登记。
   见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    "login.demoAccounts": "演示账号 · 一键登录",
  },
  en: {
    "login.demoAccounts": "Demo accounts · one-click sign-in",
  },
} as const;
