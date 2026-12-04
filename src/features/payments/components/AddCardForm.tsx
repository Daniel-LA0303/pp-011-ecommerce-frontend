"use client";

import { useEffect, useRef, useState } from "react";
import { CardCvcElement, CardExpiryElement, CardNumberElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type PaymentMethod as StripePaymentMethod, type StripeElementStyle } from "@stripe/stripe-js";
import { Lock } from "lucide-react";
import { motion } from "motion/react";
import Spinner from "@/shared/components/Spinner";
import type { CreatePaymentMethodRequest } from "@/features/payments/payments.interfaces"



const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

const inputClass =
  "w-full rounded-lg border border-border bg-primary px-4 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:ring-0";

const stripeClass = `${inputClass} [&.StripeElement--focus]:border-ter [&.StripeElement--invalid]:border-selected`;


function useStripeStyle() {
  const textRef = useRef<HTMLSpanElement>(null);
  const mutedRef = useRef<HTMLSpanElement>(null);
  const [style, setStyle] = useState<StripeElementStyle>({});

  useEffect(() => {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });

    const toRgb = (color: string) => {
      if (!ctx) return color;
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      return `rgb(${r}, ${g}, ${b})`;
    };

    const read = () => {
      if (!textRef.current || !mutedRef.current) return;
      const text = getComputedStyle(textRef.current);
      const color = toRgb(text.color);
      setStyle({
        base: {
          color,
          iconColor: color,
          fontFamily: text.fontFamily,
          fontSize: text.fontSize,
          fontWeight: text.fontWeight,
          "::placeholder": { color: toRgb(getComputedStyle(mutedRef.current).color) },
        },
        invalid: { color, iconColor: color },
      });
    };

    read();
    const observer = new MutationObserver(() => requestAnimationFrame(read));
    const options = { attributes: true, attributeFilter: ["class", "data-theme", "style"] };
    observer.observe(document.documentElement, options);
    observer.observe(document.body, options);
    return () => observer.disconnect();
  }, []);

  const probes = (
    <span aria-hidden="true" className="hidden">
      <span ref={textRef} className="text-body-md text-ter" />
      <span ref={mutedRef} className="text-muted" />
    </span>
  );

  return { style, probes };
}

interface Props {
  userId: string;
  onSave: (body: CreatePaymentMethodRequest) => Promise<void>;
}

export default function AddCardForm(props: Props) {
  if (!stripePromise) {
    return <p role="alert" className="text-body-md text-muted">Card payments are not configured.</p>;
  }
  return (
    <Elements stripe={stripePromise}>
      <CardForm {...props} />
    </Elements>
  );
}

const toProviderRaw = (pm: StripePaymentMethod) => ({
  id: pm.id,
  type: pm.type,
  livemode: pm.livemode,
  allow_redisplay: (pm as { allow_redisplay?: string }).allow_redisplay ?? "unspecified",
  billing_details: pm.billing_details,
  card: pm.card,
});

function CardForm({ userId, onSave }: Props) {
  const stripe = useStripe();
  const elements = useElements();
  const { style, probes } = useStripeStyle();

  const [holder, setHolder] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setHolder("");
    setIsDefault(false);
    setError(null);
    elements?.getElement(CardNumberElement)?.clear();
    elements?.getElement(CardExpiryElement)?.clear();
    elements?.getElement(CardCvcElement)?.clear();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const card = elements?.getElement(CardNumberElement);
    if (!stripe || !card || saving) return;

    setSaving(true);
    setError(null);
    try {
      const result = await stripe.createPaymentMethod({
        type: "card",
        card,
        billing_details: { name: holder.trim() || null },
      });
      if (result.error) {
        setError(result.error.message ?? "Check your card details");
        return;
      }

      const pm = result.paymentMethod;
      if (!pm.card) throw new Error("Stripe did not return card data");

      await onSave({
        userId,
        provider: "STRIPE",
        type: "CARD",
        externalId: pm.id,
        brand: pm.card.brand,
        last4: pm.card.last4,
        expMonth: pm.card.exp_month,
        expYear: pm.card.exp_year,
        isDefault,
        providerRaw: toProviderRaw(pm),
      });
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your card");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-5 rounded-2xl border border-border bg-sub p-6"
    >
      {probes}
      <h2 className="text-title-lg text-ter">Add payment method</h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-label-sm text-muted">Cardholder name</span>
          <input type="text" autoComplete="cc-name" value={holder} onChange={(e) => setHolder(e.target.value)} placeholder="Claire Vance" className={inputClass} />
        </label>

        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-label-sm text-muted">Card number</span>
          <CardNumberElement options={{ style, showIcon: true, classes: { base: stripeClass } }} />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-sm text-muted">Expiry (MM/YY)</span>
          <CardExpiryElement options={{ style, classes: { base: stripeClass } }} />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-sm text-muted">CVC</span>
          <CardCvcElement options={{ style, classes: { base: stripeClass } }} />
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2.5 pt-1 sm:col-span-2">
          <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="rounded border-border text-ter focus:ring-0" />
          <span className="text-body-md text-ter">Set as default payment method</span>
        </label>

        {error && (
          <p role="alert" className="text-body-md text-ter sm:col-span-2">{error}</p>
        )}

        <div className="flex items-center gap-3 pt-2 sm:col-span-2">
          <motion.button
            type="submit"
            whileTap={{ scale: 0.96 }}
            disabled={!stripe || saving}
            aria-busy={saving}
            className="flex min-w-32 items-center justify-center gap-2 rounded-full bg-ter px-6 py-2.5 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90 disabled:opacity-60"
          >
            {saving ? <Spinner /> : "Save card"}
          </motion.button>
          <button
            type="button"
            onClick={reset}
            disabled={saving}
            className="rounded-full border border-border bg-primary px-6 py-2.5 text-label-lg text-ter transition-colors duration-200 hover:bg-hover disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      </form>

      <p className="flex items-center gap-2 border-t border-border pt-3 text-label-sm text-muted">
        <Lock size={16} aria-hidden="true" />
        Your card details are encrypted and never stored on our servers.
      </p>
    </motion.section>
  );
}