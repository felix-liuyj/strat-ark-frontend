#!/bin/sh
# nginx 容器启动时按环境变量覆写运行时配置（/docker-entrypoint.d/ 自动执行）。
# API_BASE_URL 未设置时保留构建产物中的占位文件，前端回退到构建期 VITE_API_BASE_URL。
set -e

RUNTIME_FILE="/usr/share/nginx/html/runtime-config.js"

if [ -n "${API_BASE_URL:-}" ]; then
    # 仅允许 http(s) 地址，防止注入任意脚本内容
    case "$API_BASE_URL" in
        http://*|https://*) ;;
        *)
            echo "[runtime-env] API_BASE_URL 必须是 http(s) 地址，忽略: $API_BASE_URL" >&2
            exit 0
            ;;
    esac
    escaped=$(printf '%s' "$API_BASE_URL" | sed 's/[\\"]/\\&/g')
    printf 'window.__STRATARK_RUNTIME__ = { apiBaseUrl: "%s" };\n' "$escaped" > "$RUNTIME_FILE"
    echo "[runtime-env] runtime-config.js 已写入 apiBaseUrl=$API_BASE_URL"
fi
