# StratArk 前端镜像（Vite 构建 → nginx 静态托管，SPA history 回退）
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# 构建期注入 API 基址（docker-compose 通过 build arg 传入）
ARG VITE_APP_TITLE="策舟 StratArk · AI Crypto Trading Platform"
ARG VITE_API_BASE_URL=http://localhost:8000
ARG VITE_BASE_PATH=/
ARG VITE_DEFAULT_LANG=zh
ARG VITE_DEFAULT_THEME=dark
ENV VITE_APP_TITLE=$VITE_APP_TITLE
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_BASE_PATH=$VITE_BASE_PATH
ENV VITE_DEFAULT_LANG=$VITE_DEFAULT_LANG
ENV VITE_DEFAULT_THEME=$VITE_DEFAULT_THEME
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
