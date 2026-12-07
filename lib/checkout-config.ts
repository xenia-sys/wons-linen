/**
 * Orders are paused in code for now. To reopen, set ORDERS_PAUSED_BY_DEFAULT to false and deploy.
 * WONS_ORDERS_PAUSED in Vercel ("true" or "false") overrides this default after a redeploy.
 */
const ORDERS_PAUSED_BY_DEFAULT = true;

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
