// Set WONS_ORDERS_PAUSED=true in production and redeploy to pause orders.
const ORDERS_PAUSED_BY_DEFAULT = false;

export function ordersPaused() {
  const setting = process.env.WONS_ORDERS_PAUSED;
  return setting === "true" || setting === "false" ? setting === "true" : ORDERS_PAUSED_BY_DEFAULT;
}

export function checkoutGatewaySecret() {
  const key = process.env.WONS_ORDER_GATEWAY_SECRET;
  return process.env.VERCEL_ENV === "production" && !ordersPaused() && key && /^[0-9a-f]{64}$/.test(key)
    ? key
    : undefined;
}
