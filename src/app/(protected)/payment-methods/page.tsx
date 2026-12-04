"use client";

import { useEffect, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Spinner from "@/shared/components/Spinner";
import { useAuth } from "@/features/contexts/auth/hook/useAuth";
import { useApi } from "@/shared/hooks/useRequest";
import type { CreatePaymentMethodRequest, PaymentMethod } from "@/features/payments/payments.interfaces"
import AddCardForm from "@/features/payments/components/AddCardForm";

const CREATE_URL = "/payment/create-method-payment";


const isExpired = (c: PaymentMethod) => new Date(c.expYear, c.expMonth, 1) <= new Date();

const brandName = (brand: string) => brand.charAt(0).toUpperCase() + brand.slice(1);

export default function PaymentMethodsPage() {
  const { session } = useAuth();

  if (!session?.id) return <Spinner />;

  return <PaymentMethods key={session.id} userId={session.id} />;
}

function PaymentMethods({ userId }: { userId: string }) {
  const api = useApi({ getToken: () => localStorage.getItem("token") });

  const [cards, setCards] = useState<PaymentMethod[] | null>(null); 
  const [attempt, setAttempt] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchMethods = async () => {
      try {
        const data = await api.get<PaymentMethod[]>(`/payment/get-payment-methods/${userId}`, { auth: true });
        if (!cancelled) setCards(data);
      } catch (e) {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : "Could not load your cards");
      }
    };

    fetchMethods();

    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const handleRetry = () => {
    setLoadError(null);
    setAttempt((a) => a + 1);
  };

  const handleCreate = async (body: CreatePaymentMethodRequest) => {
    const created = await api.post<PaymentMethod>(CREATE_URL, body, { auth: true });
    setCards((prev) => [
      ...(prev ?? []).map((c) => (created.isDefault ? { ...c, isDefault: false } : c)),
      created,
    ]);
  };

  const handleRemove = async (methodId: string) => {
    setMenuId(null);
    setActionError(null);
    setRemovingId(methodId);
    try {
      await api.delete<string>(`/payment/delete-payment-method/${methodId}`, { auth: true });
      setCards((prev) => (prev ?? []).filter((c) => c.methodId !== methodId));
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not remove the card");
    } finally {
      setRemovingId(null);
    }
  };

  const handleSetDefault = (methodId: string) => {
    void methodId;
    setMenuId(null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex max-w-5xl mx-auto min-w-0 flex-col gap-8">
        <p className="text-body-md text-muted">Manage your saved cards for faster, encrypted checkout.</p>

        {actionError && <p role="alert" className="text-body-md text-ter">{actionError}</p>}

        {loadError ? (
          <div role="alert" className="py-8 text-center text-body-md text-ter">
            {loadError}{" "}
            <button type="button" onClick={handleRetry} className="underline">Retry</button>
          </div>
        ) : !cards ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : cards.length === 0 ? (
          <p className="py-8 text-center text-body-md text-muted">No saved cards yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            <AnimatePresence mode="popLayout">
              {cards.map((c) => {
                const label = `${brandName(c.brand)} ending ${c.last4}`;
                const expired = isExpired(c);
                const removing = removingId === c.methodId;
                const open = menuId === c.methodId;

                return (
                  <motion.article
                    key={c.methodId}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`relative flex items-center justify-between gap-4 rounded-2xl border bg-sub p-5 ${
                      c.isDefault ? "border-selected" : "border-border"
                    } ${open ? "z-10" : ""}`}
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-8 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-primary text-label-sm uppercase text-ter">
                        {c.brand.slice(0, 4)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-title-md text-ter">{label}</span>
                          {expired && (
                            <span className="rounded-full bg-badge-limited px-2.5 py-0.5 text-label-sm text-on-badge-limited">Expired</span>
                          )}
                          {c.isDefault && (
                            <span className="rounded-full bg-selected px-2.5 py-0.5 text-label-sm text-ter">Default</span>
                          )}
                        </div>
                        <p className="mt-0.5 text-body-md tabular-nums text-muted">
                          Exp {String(c.expMonth).padStart(2, "0")}/{String(c.expYear).slice(-2)}
                        </p>
                      </div>
                    </div>

                    <div
                      className="shrink-0"
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget)) setMenuId((id) => (id === c.methodId ? null : id));
                      }}
                      onKeyDown={(e) => e.key === "Escape" && setMenuId(null)}
                    >
                      {removing ? (
                        <Spinner />
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.currentTarget.focus(); // Safari no enfoca botones al hacer click
                            setMenuId(open ? null : c.methodId);
                          }}
                          disabled={removingId !== null}
                          aria-expanded={open}
                          aria-label={`Actions for ${label}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors duration-200 hover:bg-hover hover:text-ter"
                        >
                          <MoreHorizontal size={20} />
                        </button>
                      )}

                      <AnimatePresence>
                        {open && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -4 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -4 }}
                            transition={{ duration: 0.15 }}
                            onMouseDown={(e) => e.preventDefault()} 
                            className="absolute right-5 top-16 z-10 flex origin-top-right flex-col rounded-lg border border-border bg-primary p-1 shadow-lg"
                          >
                            {!c.isDefault && !expired && (
                              <button type="button" onClick={() => handleSetDefault(c.methodId)} className="rounded-md px-3 py-2 text-left text-body-md text-ter transition-colors duration-200 hover:bg-hover">
                                Set as default
                              </button>
                            )}
                            <button type="button" onClick={() => handleRemove(c.methodId)} className="rounded-md px-3 py-2 text-left text-body-md text-ter transition-colors duration-200 hover:bg-hover">
                              Remove
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        <AddCardForm userId={userId} onSave={handleCreate} />
      </div>
    </MotionConfig>
  );
}