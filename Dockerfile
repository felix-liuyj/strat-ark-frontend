# StratArk 前端镜像（Vite 构建 → nginx 静态托管，SPA history 回退）
ARG NODE_BASE_IMAGE=node:20-alpine
ARG NGINX_BASE_IMAGE=nginxinc/nginx-unprivileged:alpine
FROM ${NODE_BASE_IMAGE} AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# 构建期注入 API 基址（docker-compose 通过 build arg 传入）；
# 运行时可经 API_BASE_URL 环境变量覆写（docker/40-runtime-env.sh 写 runtime-config.js），
# 换环境无需重建镜像。
ARG VITE_APP_TITLE="策舟 StratArk · AI Crypto Trading Platform"
ARG VITE_API_BASE_URL=http://localhost:8000
ARG VITE_BASE_PATH=/
ARG VITE_DEFAULT_LANG=zh
ARG VITE_DEFAULT_THEME=dark
# OAuth 公开 client_id（public PKCE，无 secret）：留空即隐藏对应登录按钮
ARG VITE_OAUTH_GOOGLE_CLIENT_ID=
ARG VITE_OAUTH_MICROSOFT_CLIENT_ID=
ARG VITE_OAUTH_MICROSOFT_TENANT=common
ARG VITE_OAUTH_REDIRECT_URI=
ENV VITE_APP_TITLE=$VITE_APP_TITLE
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_BASE_PATH=$VITE_BASE_PATH
ENV VITE_DEFAULT_LANG=$VITE_DEFAULT_LANG
ENV VITE_DEFAULT_THEME=$VITE_DEFAULT_THEME
ENV VITE_OAUTH_GOOGLE_CLIENT_ID=$VITE_OAUTH_GOOGLE_CLIENT_ID
ENV VITE_OAUTH_MICROSOFT_CLIENT_ID=$VITE_OAUTH_MICROSOFT_CLIENT_ID
ENV VITE_OAUTH_MICROSOFT_TENANT=$VITE_OAUTH_MICROSOFT_TENANT
ENV VITE_OAUTH_REDIRECT_URI=$VITE_OAUTH_REDIRECT_URI
RUN npm run build

# 非 root 运行：unprivileged 镜像以 nginx(101) 用户启动，监听 8080（非特权端口）
FROM ${NGINX_BASE_IMAGE}
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --chown=nginx:nginx --from=build /app/dist /usr/share/nginx/html
COPY --chmod=755 docker/40-runtime-env.sh /docker-entrypoint.d/40-runtime-env.sh
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
