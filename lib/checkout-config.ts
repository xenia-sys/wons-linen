/** Set WONS_ORDERS_PAUSED=true in Vercel (and redeploy) to stop taking orders for a while. */
export function ordersPaused() {
  return process.env.WONS_ORDERS_PAUSED === "true";
}

export function checkoutGatewaySecret() {
  const key = process.env.WONS_ORDER_GATEWAY_SECRET;
  return process.env.VERCEL_ENV === "production" && !ordersPaused() && key && /^[0-9a-f]{64}$/.test(key)
    ? key
    : undefined;
}
