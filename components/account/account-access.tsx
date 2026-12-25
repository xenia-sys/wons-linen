"use client";
import { useDisplayCurrency } from "../display-currency-provider";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { parseUsername } from "../../lib/customer-account";
import { accountRedirect, customerAuth, customerAuthMessage } from "../../lib/customer-browser";
import { policyLinks } from "../../lib/policy-links";

const linkSent = "If your email can be used, a sign-in link is on its way. Open it in the same browser to continue.";

export function AccountAccess({
  enabled, linkError,
}: { enabled: boolean; linkError?: string }) {
  const { t, locale } = useDisplayCurrency();
  const [mode, setMode] = useState<"sign-in" | "register">("sign-in");
  const [withPassword, setWithPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const registering = mode === "register";
  const passwordLogin = !registering && withPassword;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || busy) return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const username = parseUsername(form.get("username"));
    setError("");
    setMessage("");
    if (registering && !username) {
      setError("Enter a username between 2 and 60 characters.");
      return;
    }
    setBusy(true);
    try {
      const { error } = passwordLogin
        ? await customerAuth().auth.signInWithPassword({
            email, password: String(form.get("password") ?? ""),
          })
        : await customerAuth().auth.signInWithOtp({
            email,
            options: {
              shouldCreateUser: registering,
              emailRedirectTo: accountRedirect(),
              ...(registering ? { data: { wons_username: username } } : {}),
            },
          });
      if (error) {
        // Do not disclose whether a submitted email has an account.
        if (error.code === "otp_disabled" || error.code === "user_not_found")
          setMessage(linkSent);
        else setError(customerAuthMessage(error));
      } else if (!passwordLogin) {
        setMessage(linkSent);
      }
    } catch {
      setError("We could not connect. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function changeMode(next: typeof mode) {
    setMode(next);
    setWithPassword(false);
    setError("");
    setMessage("");
  }

  return (
    <div className="account-access">
      <div className="account-switch" aria-label={t("Account access")}>
        <button type="button" aria-pressed={!registering} onClick={() => changeMode("sign-in")} disabled={busy}>
          {t("Sign in")}
        </button>
        <button type="button" aria-pressed={registering} onClick={() => changeMode("register")} disabled={busy}>
          {t("Create account")}
        </button>
      </div>
      <h2>{registering ? t("Create your account") : t("Welcome back")}</h2>
      <p>{registering
        ? t("Just a username and email. We’ll send you a secure link to verify your email.")
        : passwordLogin ? t("Sign in using your email and password.")
          : t("Enter your email to receive a secure sign-in link.")}</p>
      {!enabled && <p className="account-notice" role="status">{t("Account access will open once email verification is ready.")}</p>}
      {linkError && <p className="account-error" role="alert">{linkError}</p>}
      <form onSubmit={submit} aria-label={registering ? t("Create account") : t("Sign in")}>
        <fieldset disabled={!enabled || busy} className="account-form">
          {registering && <label>{t("Username")}<input name="username" autoComplete="nickname" required minLength={2} maxLength={60} /></label>}
          <label>{t("Email")}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          {passwordLogin && <label>{t("Password")}<input name="password" type="password" autoComplete="current-password" required maxLength={72} /></label>}
          <button className="button dark" type="submit">
            {busy ? t("Please wait…") : registering ? t("Create account") : passwordLogin ? t("Sign in") : t("Send sign-in link")}
          </button>
        </fieldset>
      </form>
      {message && <p className="account-notice" role="status">{t(message)}</p>}
      {error && <p className="account-error" role="alert">{t(error)}</p>}
      {!registering && enabled && (
        <button className="underlined-link" type="button" disabled={busy} onClick={() => {
          setWithPassword(!withPassword);
          setMessage("");
          setError("");
        }}>{passwordLogin ? t("Use an email link instead") : t("Use a password instead")}</button>
      )}
      <p className="account-small">{t("An account is optional.")} <Link href="/shop">{t("Continue exploring")}</Link>.</p>
      <Link className="account-small underlined-link" href={policyLinks.privacy.href}>{locale === "zh" ? t(policyLinks.privacy.en) : policyLinks.privacy[locale]}</Link>
    </div>
  );
}
