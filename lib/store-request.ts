import { translateStore } from "./store-messages";
import { cookies, headers } from "next/headers";
import { currencyCookie, languageCookie, storeRegion } from "./store-region";

export async function getStoreRegion() {
  const [request, preferences] = await Promise.all([headers(), cookies()]);
  return storeRegion(request.get("x-vercel-ip-country"), preferences.get(languageCookie)?.value,
    preferences.get(currencyCookie)?.value);
}

export async function getStoreTranslator() {
  const { locale } = await getStoreRegion();
  return (source: string) => translateStore(locale, source);
}
