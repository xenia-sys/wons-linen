"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { money, subtotal, unitPrice } from "../lib/commerce";
import type { Address } from "../lib/customer-account";
import { customerAuth } from "../lib/customer-browser";
import { checkoutAddresses } from "../lib/checkout-addresses";
import { addressLines, COD_LABEL, ORDER_COUNTRY, orderReference, type OrderAddress, type OrderDetails, type OrderItem, type OrderReceipt } from "../lib/orders";
import { policyLinks } from "../lib/policy-links";
import type { ResolvedLine } from "../lib/types";
import { useBag } from "./cart-provider";
import { checkoutIdentity, useCheckoutAccount, type CheckoutIdentity } from "./checkout-account";
import { useDisplayCurrency } from "./display-currency-provider";
import { GarmentArt } from "./garment-art";
import { Arrow, BagIcon } from "./icons";

const FORM_ID = "checkout-details";

type Field = {
  key: string;
  label: string;
  type?: "email" | "tel";
  wide?: boolean;
  optional?: boolean;
  max?: number;
};

const contactFields: Field[] = [
  { key: "email", label: "Email address", type: "email" },
  { key: "phone", label: "Phone number", type: "tel" },
];

const addressFields: Field[] = [
  { key: "first-name", label: "First name", max: 80 },
  { key: "last-name", label: "Last name", max: 80 },
  { key: "street", label: "Street address", wide: true },
  { key: "unit", label: "Apartment, suite, etc.", wide: true, optional: true },
  { key: "city", label: "Town / city", max: 100 },
  { key: "province", label: "State / province", optional: true, max: 100 },
  { key: "postcode", label: "Postal code", optional: true, max: 20 },
];

function Fields({ prefix, fields, defaults }: { prefix: string; fields: Field[]; defaults?: Record<string, string> }) {
  const { t } = useDisplayCurrency();
  return (
    <div className="checkout-field-grid">
      {fields.map(({ key, label, type, wide, optional, max }) => {
        const id = `checkout-${prefix}-${key}`;
        return (
          <div key={key} className={wide ? "checkout-field checkout-wide" : "checkout-field"}>
            <label htmlFor={id}>
              {t(label)} {optional && <span>{t("(optional)")}</span>}
            </label>
            <input id={id} type={type ?? "text"} required={!optional} defaultValue={defaults?.[key]} maxLength={max ?? (type === "tel" ? 40 : 160)} />
          </div>
        );
      })}
    </div>
  );
}

function AddressFields({ prefix, initial }: { prefix: string; initial?: OrderAddress }) {
  const { t } = useDisplayCurrency();
  const defaults = initial && {
    "first-name": initial.firstName, "last-name": initial.lastName, street: initial.street,
    unit: initial.unit, city: initial.city, province: initial.province, postcode: initial.postcode,
  };
  return (
    <>
      <Fields prefix={prefix} fields={addressFields} defaults={defaults} />
      <p className="checkout-country"><strong>{t("Country / region:")}</strong> {t(ORDER_COUNTRY)}</p>
    </>
  );
}

function getAddress(read: (field: string) => string, prefix: string): OrderAddress {
  const value = (field: string) => read(`${prefix}-${field}`);
  return {
    firstName: value("first-name"), lastName: value("last-name"), street: value("street"),
    unit: value("unit"), city: value("city"), province: value("province"),
    postcode: value("postcode"), country: ORDER_COUNTRY,
  };
}

type Review = OrderDetails & { items: OrderItem[]; separateDelivery: boolean };
type CheckoutReceipt = OrderReceipt & { linkedToAccount: boolean };
type CheckoutFormProps = {
  lines: ResolvedLine[];
  complete: (receipt: CheckoutReceipt, items: OrderItem[]) => void;
  accountsEnabled: boolean;
};

function OrderSummary({
  lines, reviewing, changed, placing, error, place, agreed, setAgreed,
}: {
  lines: ResolvedLine[];
  reviewing: boolean; changed: boolean; placing: boolean;
  error: { message: string; code?: string } | null; place: () => void;
  agreed: boolean; setAgreed: (value: boolean) => void;
}) {
  const { t } = useDisplayCurrency();
  const count = lines.reduce((total, line) => total + line.quantity, 0);
  const { currency, format } = useDisplayCurrency();
  return (
    <aside className="checkout-summary" aria-labelledby="checkout-summary-title">
      <div className="checkout-summary-heading">
        <h2 id="checkout-summary-title">{t("Your order")}</h2>
        <Link href="/bag" className="underlined-link">{t("Edit bag")}</Link>
      </div>
      <p className="checkout-subtle">{`${count} ${count === 1 ? "item" : "items"} in your bag`}</p>
      <ul className="checkout-items">
        {lines.map(({ variantId, product, variant, quantity }) => {
          const cover =
            product.images?.find((image) => image.color === variant.color) ??
            product.images?.find((image) => !image.color) ??
            product.images?.[0];
          return (
            <li key={variantId} className="checkout-item">
              <div className="checkout-thumbnail">
                {cover ? (
                  <Image src={cover.src} alt="" width={128} height={160} />
                ) : (
                  <GarmentArt category={product.category} color={variant.color_hex} />
                )}
              </div>
              <div className="checkout-item-details">
                <p>{product.name}</p>
                <p className="checkout-subtle">{t(variant.color)} / {t("Size")} {variant.size}</p>
                <p className="checkout-subtle">{t("Qty")} {quantity}</p>
              </div>
              <strong className="checkout-item-amount">{format(unitPrice(variant) * quantity)}</strong>
            </li>
          );
        })}
      </ul>
      <dl className="checkout-totals">
        <div><dt>{t("Subtotal")}</dt><dd>{format(subtotal(lines))}</dd></div>
        <div><dt>{t("Delivery")}</dt><dd>{t("Free shipping")}</dd></div>
        <div><dt>{t("Taxes & fees")}</dt><dd>{t("Included in product prices")}</dd></div>
        <div className="checkout-total"><dt>{t("Order total")}</dt><dd>{format(subtotal(lines))}</dd></div>
      </dl>
      {currency !== "VND" && <p className="checkout-subtle">{t("Orders are recorded in VND")} ({money(subtotal(lines))}). {t(`${currency} amounts are estimates.`)}</p>}
      {error && <p className="checkout-summary-notice" role="alert">{error.message} {error.code === "BAG_CHANGED" && <a href="/bag" className="underlined-link">Refresh bag</a>}</p>}
      {error?.code === "ACCOUNT_SESSION" && <Link href="/account" target="_blank" rel="noopener noreferrer" className="underlined-link">Open your account in a new tab</Link>}
      {reviewing ? (
        <>
          {changed && <p className="checkout-summary-notice" role="alert">Your bag changed. Edit your details and review the updated order.</p>}
          <label className="checkout-checkbox checkout-agreement">
            <input type="checkbox" required checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
            <span>
              {t("I agree to the")}{" "}
              <Link className="underlined-link" href={policyLinks["terms-of-use"].href} target="_blank" rel="noopener noreferrer">{t("Terms of Use")}</Link>{" "}
              and the{" "}
              <Link className="underlined-link" href={policyLinks["returns-and-refunds"].href} target="_blank" rel="noopener noreferrer">{t("Returns and Refunds Policy")}</Link>,
              {t("and I have read the")}{" "}
              <Link className="underlined-link" href={policyLinks.privacy.href} target="_blank" rel="noopener noreferrer">{t("Privacy Policy")}</Link>.
              <span className="sr-only"> {t("Policy links open in a new tab.")}</span>
            </span>
          </label>
          {!agreed && <p className="checkout-subtle checkout-agreement-hint" id="checkout-agreement-hint">{t("Tick the box above to place your order.")}</p>}
          <button className="button dark checkout-review-button" type="button" onClick={place} disabled={placing || changed || !agreed}
            aria-describedby={agreed ? undefined : "checkout-agreement-hint"}>
            {placing ? t("Placing order…") : t("Place order")} <Arrow />
          </button>
        </>
      ) : (
        <button className="button dark checkout-review-button" type="submit" form={FORM_ID}>
          {t("Review order")} <Arrow />
        </button>
      )}
      <p className="checkout-subtle checkout-payment-note">{t("Pay in cash when your order is delivered.")}</p>
    </aside>
  );
}

function CheckoutWithAccount(props: CheckoutFormProps) {
  const { t } = useDisplayCurrency();
  const { loading, identity, addresses } = useCheckoutAccount(props.accountsEnabled);
  if (loading) return <p className="checkout-loading" role="status">{t("Loading your checkout details…")}</p>;
  return <CheckoutForm key={identity?.id ?? "guest"} identity={identity} addresses={addresses} {...props} />;
}

function CheckoutForm({ lines, complete, identity, addresses, accountsEnabled }: CheckoutFormProps & {
  identity: CheckoutIdentity | null;
  addresses: Address[];
}) {
  const { t } = useDisplayCurrency();
  const router = useRouter();
  const [initial] = useState(() => checkoutAddresses(addresses));
  const items = lines.map(line => ({ variantId: line.variantId, quantity: line.quantity, price: unitPrice(line.variant) }));
  const [separateDelivery, setSeparateDelivery] = useState(initial.separate);
  const [review, setReview] = useState<Review | null>(null);
  const [placing, setPlacing] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const requestId = useRef<string>(null);
  const inFlight = useRef(false);
  const reviewTitle = useRef<HTMLHeadingElement>(null);
  const editTarget = useRef<HTMLFormElement>(null);
  const changed = Boolean(review && JSON.stringify(review.items) !== JSON.stringify(items));

  useEffect(() => {
    if (review) reviewTitle.current?.focus();
  }, [review]);

  function reviewOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    // Do not let native form submission include customer information.
    const read = (key: string) => {
      const field = form.elements.namedItem(`checkout-${key}`);
      return field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement
        ? field.value.trim()
        : "";
    };
    for (const field of Array.from(form.elements)) {
      if (field instanceof HTMLInputElement && field.required && !field.value.trim()) {
        field.value = "";
        form.reportValidity();
        return;
      }
    }
    const billing = getAddress(read, "billing");
    setError(null);
    setReview({
      email: read("contact-email"), phone: read("contact-phone"),
      billing, delivery: separateDelivery ? getAddress(read, "delivery") : billing,
      separateDelivery, notes: read("notes"), items,
    });
  }

  function editDetails() {
    setReview(null);
    setError(null);
    requestAnimationFrame(() => editTarget.current?.querySelector("input")?.focus());
  }

  async function placeOrder() {
    if (!review || changed || !agreed || inFlight.current) return;
    inFlight.current = true;
    setPlacing(true);
    setError(null);
    try {
      let token: string | undefined;
      if (accountsEnabled) {
        const { data: { session }, error: sessionError } = await customerAuth().auth.getSession();
        const latest = checkoutIdentity(session);
        if (latest?.id !== identity?.id || (identity && sessionError)) {
          setError({ message: "Your account session changed. Sign in again and review your order details.", code: "ACCOUNT_SESSION" });
          return;
        }
        if (latest && session) token = session.access_token;
      }
      requestId.current ??= crypto.randomUUID();
      const { separateDelivery: _separateDelivery, ...details } = review;
      const response = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ id: requestId.current, ...details }),
        signal: AbortSignal.timeout(18000),
      });
      const result = await response.json();
      if (!response.ok) {
        if (result.code === "BAG_CHANGED") {
          requestId.current = null;
          router.refresh();
        }
        setError({ message: result.message ?? "We could not confirm your order.", code: result.code });
        return;
      }
      complete({ ...result, linkedToAccount: Boolean(token) }, review.items);
    } catch {
      setError({ message: "We could not confirm your order yet. Retry here with the same details to avoid a duplicate." });
    } finally {
      inFlight.current = false;
      setPlacing(false);
    }
  }

  return (
    <div className="checkout-layout">
      <div className="checkout-main">
        <form ref={editTarget} id={FORM_ID} autoComplete="on" hidden={review !== null} onSubmit={reviewOrder}>
          <fieldset className="checkout-section">
            <legend>{t("Contact details")}</legend>
            <p className="checkout-subtle">{identity
              ? t("Your order will appear in Recent orders. You can change the contact and address details for this order.")
              : t("You can check out as a guest. No account is needed.")}</p>
            <Fields prefix="contact" fields={contactFields} defaults={identity ? { email: identity.email } : undefined} />
          </fieldset>
          <fieldset className="checkout-section">
            <legend>{t("Billing address")}</legend>
            {initial.billing && <p className="checkout-subtle">{t("Filled from your saved addresses.")}</p>}
            <AddressFields prefix="billing" initial={initial.billing} />
          </fieldset>
          <fieldset className="checkout-section">
            <legend>{t("Delivery address")}</legend>
            <label className="checkout-checkbox">
              <input
                type="checkbox"
                checked={separateDelivery}
                onChange={(event) => setSeparateDelivery(event.target.checked)}
              />
              {t("Ship to a different address?")}
            </label>
            {separateDelivery ? (
              <AddressFields prefix="delivery" initial={initial.shipping} />
            ) : (
              <p className="checkout-subtle">{t("Same as the billing address.")}</p>
            )}
          </fieldset>
          <fieldset className="checkout-section">
            <legend>{t("Order notes")}</legend>
            <div className="checkout-field">
              <label htmlFor="checkout-notes">{t("Delivery instructions")} <span>{t("(optional)")}</span></label>
              <textarea id="checkout-notes" rows={3} maxLength={500} />
            </div>
          </fieldset>
        </form>
        {review && (
          <section className="checkout-details-review" aria-labelledby="checkout-review-title">
            <div className="checkout-summary-heading">
              <h2 id="checkout-review-title" ref={reviewTitle} tabIndex={-1}>{t("Review your details")}</h2>
              <button type="button" className="underlined-link checkout-edit" onClick={editDetails} disabled={placing}>{t("Edit details")}</button>
            </div>
            <dl>
              <div><dt>{t("Contact details")}</dt><dd>{review.email} · {review.phone}</dd></div>
              <div>
                <dt>{t("Billing address")}</dt>
                <dd>{addressLines(review.billing).map((line, index) => <span key={index}>{line}</span>)}</dd>
              </div>
              <div>
                <dt>{t("Delivery address")}</dt>
                <dd>{review.separateDelivery ? addressLines(review.delivery).map((line, index) => <span key={index}>{line}</span>) : t("Same as the billing address.")}</dd>
              </div>
              {review.notes && <div><dt>{t("Order notes")}</dt><dd>{review.notes}</dd></div>}
            </dl>
          </section>
        )}
        <section className="checkout-payment" aria-labelledby="checkout-payment-title">
          <h2 id="checkout-payment-title">{t("Payment")}</h2>
          <p><strong>{t(COD_LABEL)}</strong></p>
          <p className="checkout-subtle">{t("Pay in cash when your order is delivered. This is the only payment method.")}</p>
          <nav aria-label="Store policies" className="checkout-policy-links">
            {Object.values(policyLinks).map(({ href, en }) => (
              <Link key={href} className="underlined-link" href={href} target="_blank" rel="noopener noreferrer">
                {en}<span className="sr-only"> (opens in a new tab)</span>
              </Link>
            ))}
          </nav>
        </section>
      </div>
      <OrderSummary lines={lines} reviewing={review !== null} changed={changed} placing={placing} error={error} place={placeOrder} agreed={agreed} setAgreed={setAgreed} />
    </div>
  );
}

export function Checkout({ enabled, accountsEnabled }: { enabled: boolean; accountsEnabled: boolean }) {
  const { t } = useDisplayCurrency();
  const { ready, lines, consume } = useBag();
  const [receipt, setReceipt] = useState<CheckoutReceipt | null>(null);
  const receiptTitle = useRef<HTMLHeadingElement>(null);
  const canOrder = enabled && lines.length > 0 && lines.every(line => line.product.status === "published" && !line.product.is_demo);
  useEffect(() => {
    if (receipt) receiptTitle.current?.focus();
  }, [receipt]);
  return (
    <section className="checkout-page" aria-labelledby="checkout-title">
      <header className="checkout-header">
        <nav aria-label="Checkout steps" className="checkout-steps">
          <Link href="/bag">{t("Bag")}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="step">{t("Checkout")}</span>
        </nav>
        <h1 id="checkout-title">{t("Checkout")}</h1>
      </header>
      {receipt ? (
        <section className="checkout-empty" aria-labelledby="checkout-receipt">
          <BagIcon />
          <h2 id="checkout-receipt" tabIndex={-1} ref={receiptTitle}>{t("Order received.")}</h2>
          <p><strong>{orderReference(receipt.order_number)}</strong> · {money(receipt.total_vnd)}</p>
          <p>{t("WONS will contact you to confirm. Pay in cash when your order is delivered.")}</p>
          {receipt.linkedToAccount && <p><Link href="/account#recent-orders" className="underlined-link">{t("View recent orders")}</Link></p>}
          <Link href="/shop" className="button dark">{t("Continue exploring")} <Arrow /></Link>
        </section>
      ) : !ready ? (
        <p className="checkout-loading" role="status">{t("Loading your bag…")}</p>
      ) : !lines.length ? (
        <div className="checkout-empty">
          <BagIcon />
          <h2>{t("Your bag is empty.")}</h2>
          <p>{t("Add an item to your bag to continue.")}</p>
          <Link href="/shop" className="button dark">{t("Explore the collection")} <Arrow /></Link>
        </div>
      ) : !canOrder ? (
        <div className="checkout-empty">
          <BagIcon />
          <h2>{t("Checkout is currently unavailable.")}</h2>
          <p>{t("Return to your bag to review the available items.")}</p>
          <Link href="/bag" className="button dark">{t("Review bag")} <Arrow /></Link>
        </div>
      ) : (
        <>
          <div className="checkout-preview-notice">
            <strong>{t("Delivery within Vietnam")}</strong>
            <p>{t("Free shipping. Review your details before placing your order.")}</p>
          </div>
          <CheckoutWithAccount lines={lines} accountsEnabled={accountsEnabled} complete={(order, items) => {
            setReceipt(order);
            consume(items);
          }} />
        </>
      )}
    </section>
  );
}
