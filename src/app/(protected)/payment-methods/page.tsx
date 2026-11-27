"use client";

import { useEffect, useState } from "react";
import { Lock, MoreHorizontal } from "lucide-react";
import Spinner from "@/shared/components/spinner";

// Move to payments interfaces file later (features/payments)
interface PaymentCard {
  cardId: string;
  brand: "VISA" | "MC" | "AMEX";
  brandName: string;
  last4: string;
  holder: string;
  expMonth: number;
  expYear: number; // 4 digits
  isDefault: boolean;
}

/* ============================================================
   FAKE BACKEND
   Replace with a real fetch later (features/payments/api).
   Real card data never touches our server: the tokenization
   (Stripe or similar) happens in the provider's own fields.
   ============================================================ */
const fakeFetchCards = () =>
  new Promise<PaymentCard[]>((resolve) =>
    setTimeout(
      () =>
        resolve([
          { cardId: "c1", brand: "VISA", brandName: "Visa", last4: "4242", holder: "Claire Vance", expMonth: 8, expYear: 2028, isDefault: true },
          { cardId: "c2", brand: "MC", brandName: "Mastercard", last4: "8819", holder: "Claire Vance", expMonth: 11, expYear: 2027, isDefault: false },
          { cardId: "c3", brand: "AMEX", brandName: "Amex", last4: "1004", holder: "Claire Vance", expMonth: 4, expYear: 2026, isDefault: false },
        ]),
      400
    )
  );

// Expired when the last day of the expiry month is already past
const isExpired = (c: PaymentCard) => new Date(c.expYear, c.expMonth, 0) < new Date();

/* ============================================================
   PAYMENT METHODS PAGE
   The account sidebar belongs to the protected layout,
   so this page only renders the content column.
   Contrast rule: the page is bg-primary, so panels use bg-sub
   and everything inside a panel (inputs, chips, menus) uses bg-primary.
   ============================================================ */
export default function PaymentMethodsPage() {
  // --- UI state ---
  const [cards, setCards] = useState<PaymentCard[] | null>(null); // null = loading
  const [menuId, setMenuId] = useState<string | null>(null);      // card with its actions menu open
  const [form, setForm] = useState({ holder: "", number: "", expiry: "", cvc: "", isDefault: false });

  // Initial data load (fake backend call)
  useEffect(() => {
    fakeFetchCards().then(setCards);
  }, []);

  const setField = (field: string, value: string | boolean) => setForm((f) => ({ ...f, [field]: value }));

  // Makes one card the default and clears the flag on the rest
  const makeDefault = (id: string) => {
    setCards((prev) => (prev ?? []).map((c) => ({ ...c, isDefault: c.cardId === id })));
    setMenuId(null);
  };

  const removeCard = (id: string) => {
    setCards((prev) => (prev ?? []).filter((c) => c.cardId !== id));
    setMenuId(null);
  };

  // Static for now: later the provider tokenizes the card and the API returns brand + last4
  const saveCard = (e: React.FormEvent) => {
    e.preventDefault();
    const [mm, yy] = form.expiry.split("/");
    const digits = form.number.replace(/\s/g, "");
    const newCard: PaymentCard = {
      cardId: crypto.randomUUID(),
      brand: "VISA",
      brandName: "Visa",
      last4: digits.slice(-4) || "0000",
      holder: form.holder || "Cardholder",
      expMonth: Number(mm) || 1,
      expYear: 2000 + (Number(yy) || 30),
      isDefault: form.isDefault,
    };
    setCards((prev) => [...(form.isDefault ? (prev ?? []).map((c) => ({ ...c, isDefault: false })) : prev ?? []), newCard]);
    setForm({ holder: "", number: "", expiry: "", cvc: "", isDefault: false });
  };

  // Shared by the four inputs so they never drift apart between themes
  const inputClass =
    "rounded-lg border border-border bg-primary px-4 py-2.5 text-body-md placeholder:text-muted focus:border-ter focus:ring-0";

  return (
    <div className="flex w-full min-w-0 flex-col gap-8">
      <p className="text-body-md text-muted">Manage your saved cards for faster, encrypted checkout.</p>

      {/* ======================= SAVED CARDS LIST
          The row could be a component: <PaymentCardRow /> ======================= */}
      {!cards ? (
        <div className="flex justify-center py-16">
          <Spinner size={28} />
        </div>
      ) : cards.length === 0 ? (
        <p className="py-8 text-center text-body-md text-muted">No saved cards yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {cards.map((c) => (
            <article key={c.cardId} className="relative flex items-center justify-between gap-4 rounded-2xl border border-border bg-sub p-5">
              <div className="flex min-w-0 items-center gap-4">
                {/* Brand chip */}
                <div className="flex h-8 w-12 shrink-0 items-center justify-center rounded-md border border-border bg-primary text-label-sm">
                  {c.brand}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-title-md">{c.brandName} ending {c.last4}</span>
                    {/* Badge: expired first, then default (first match wins) */}
                    {isExpired(c) ? (
                      <span className="rounded-full bg-badge-limited px-2.5 py-0.5 text-label-sm text-on-badge-limited">Expired</span>
                    ) : c.isDefault ? (
                      <span className="rounded-full bg-selected px-2.5 py-0.5 text-label-sm">Default</span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-body-md tabular-nums text-muted">
                    {c.holder} · Exp {String(c.expMonth).padStart(2, "0")}/{String(c.expYear).slice(-2)}
                  </p>
                </div>
              </div>

              {/* Actions menu (static dropdown) */}
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => setMenuId(menuId === c.cardId ? null : c.cardId)}
                  aria-label={`Actions for ${c.brandName} ending ${c.last4}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors duration-200 hover:bg-hover hover:text-ter"
                >
                  <MoreHorizontal size={20} />
                </button>
                {menuId === c.cardId && (
                  <div className="absolute right-5 top-16 z-10 flex flex-col rounded-lg border border-border bg-primary p-1 shadow-lg">
                    {!c.isDefault && !isExpired(c) && (
                      <button type="button" onClick={() => makeDefault(c.cardId)} className="rounded-md px-3 py-2 text-left text-body-md transition-colors duration-200 hover:bg-hover">
                        Set as default
                      </button>
                    )}
                    <button type="button" onClick={() => removeCard(c.cardId)} className="rounded-md px-3 py-2 text-left text-body-md transition-colors duration-200 hover:bg-hover">
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ======================= ADD PAYMENT METHOD FORM
          Could be a component: <AddCardForm /> ======================= */}
      <section className="flex flex-col gap-5 rounded-2xl border border-border bg-sub p-6">
        <h2 className="text-title-lg">Add payment method</h2>

        <form onSubmit={saveCard} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-label-sm text-muted">Cardholder name</span>
            <input type="text" value={form.holder} onChange={(e) => setField("holder", e.target.value)} placeholder="Claire Vance" className={inputClass} />
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-label-sm text-muted">Card number</span>
            <input type="text" inputMode="numeric" value={form.number} onChange={(e) => setField("number", e.target.value)} placeholder="4242 •••• •••• 4242" className={`${inputClass} tabular-nums`} />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-sm text-muted">Expiry (MM/YY)</span>
            <input type="text" value={form.expiry} onChange={(e) => setField("expiry", e.target.value)} placeholder="08/29" className={`${inputClass} tabular-nums`} />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-sm text-muted">CVC</span>
            <input type="text" inputMode="numeric" value={form.cvc} onChange={(e) => setField("cvc", e.target.value)} placeholder="123" className={`${inputClass} tabular-nums`} />
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2.5 pt-1 sm:col-span-2">
            <input type="checkbox" checked={form.isDefault} onChange={(e) => setField("isDefault", e.target.checked)} className="rounded border-border text-ter focus:ring-0" />
            <span className="text-body-md">Set as default payment method</span>
          </label>

          <div className="flex items-center gap-3 pt-2 sm:col-span-2">
            <button type="submit" className="rounded-full bg-ter px-6 py-2.5 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90">
              Save card
            </button>
            {/* bg-primary + border so it stands out on the bg-sub panel */}
            <button
              type="button"
              onClick={() => setForm({ holder: "", number: "", expiry: "", cvc: "", isDefault: false })}
              className="rounded-full border border-border bg-primary px-6 py-2.5 text-label-lg transition-colors duration-200 hover:bg-hover"
            >
              Cancel
            </button>
          </div>
        </form>

        <p className="flex items-center gap-2 border-t border-border pt-3 text-label-sm text-muted">
          <Lock size={16} aria-hidden="true" />
          Your card details are encrypted and never stored on our servers.
        </p>
      </section>
    </div>
  );
}