/* 运行时配置占位：生产容器启动时由 nginx 入口脚本（docker/40-runtime-env.sh）
   按环境变量覆写本文件，实现「换环境不重建镜像」；本地开发保持空对象，
   env.ts 回退到构建期 VITE_API_BASE_URL。 */
window.__STRATARK_RUNTIME__ = {};
