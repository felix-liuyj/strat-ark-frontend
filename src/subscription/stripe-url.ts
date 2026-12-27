/** Stripe 托管页地址白名单：只允许官方 stripe.com HTTPS 地址。 */
export function resolveStripeHostedUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    if (hostname !== "stripe.com" && !hostname.endsWith(".stripe.com")) return null;
    return url.toString();
  } catch {
    return null;
  }
}
