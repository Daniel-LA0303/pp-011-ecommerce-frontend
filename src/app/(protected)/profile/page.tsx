'use client';
import { useAuth } from "@/features/contexts/auth/hook/useAuth";
import AddressForm from "@/features/user/AddressForm";
import { UserProfile } from "@/features/user/user.interfaces";
import Spinner from "@/shared/components/Spinner";
import { useApi } from "@/shared/hooks/useRequest";
import { useCallback, useEffect, useState } from "react";
import { motion, MotionConfig, AnimatePresence } from 'motion/react';
import { container } from "@/shared/helpers/animations";

export default function ProfilePage() {
  const api = useApi();
  const { session, isReady } = useAuth();

  // Only true on the first load, so refetches do not unmount the page
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile>();

  const fetchProfile = useCallback(async () => {
    if (!session?.id) return;
    try {
      const data = await api.get<UserProfile>(`/auth/users/get-user-info/${session.id}`);
      setUserProfile(data);
    } catch (err: any) {
      console.log(err.message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.id]);

  useEffect(() => {
    // Wait until the session is restored from localStorage
    if (!isReady || !session?.id) return;

    const init = async () => {
      setLoading(true);
      await fetchProfile();
      setLoading(false);
    };
    init();
  }, [isReady, session?.id, fetchProfile]);

  const editInfoUser = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // TODO: connect to the update-user endpoint when it exists
    console.log({
      name: userProfile?.user.name,
      birthOfDate: userProfile?.user.birthOfDate,
      phoneNUmber: userProfile?.user.phoneNUmber,
    });
  };

  const updateUserField = (field: "name" | "phoneNUmber" | "birthOfDate", value: string) =>
    setUserProfile(prev =>
      prev ? { ...prev, user: { ...prev.user, [field]: value } } : prev
    );

  return (
    <main className="flex-1">
      {!loading ? (
        <motion.section
          key="content"
          className="bg-primary"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <div className="mx-auto max-w-7xl flex flex-col items-start gap-10 px-6 lg:flex-row lg:px-8">
            <div className="flex w-full min-w-0 flex-1 flex-col gap-6">

              {/* Personal information */}
              <section className="flex flex-col gap-5 rounded-2xl border border-border bg-sub p-6">
                <h2 className="font-title text-title-lg text-ter">
                  Personal information
                </h2>

                <form
                  onSubmit={editInfoUser}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  <label className="flex flex-col gap-1.5">
                    <span className="text-label-sm text-muted">Username</span>
                    <input
                      type="text"
                      value={userProfile?.user.username ?? ""}
                      readOnly
                      className="rounded-lg border border-border bg-disabled px-4 py-2.5 text-body-md text-muted"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-label-sm text-muted">Full name</span>
                    <input
                      type="text"
                      value={userProfile?.user.name ?? ""}
                      onChange={(e) => updateUserField("name", e.target.value)}
                      placeholder="Full name"
                      className="rounded-lg border border-border bg-sub px-4 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:ring-0"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="text-label-sm text-muted">Email</span>
                    <input
                      type="email"
                      value={userProfile?.user.email ?? ""}
                      readOnly
                      className="rounded-lg border border-border bg-disabled px-4 py-2.5 text-body-md text-muted"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-label-sm text-muted">Phone</span>
                    <input
                      type="tel"
                      value={userProfile?.user.phoneNUmber ?? ""}
                      onChange={(e) => updateUserField("phoneNUmber", e.target.value)}
                      placeholder="Phone number"
                      className="rounded-lg border border-border bg-sub px-4 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:ring-0"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-label-sm text-muted">Date of birth</span>
                    <input
                      type="date"
                      value={userProfile?.user.birthOfDate ?? ""}
                      onChange={(e) => updateUserField("birthOfDate", e.target.value)}
                      className="rounded-lg border border-border bg-sub px-4 py-2.5 text-body-md text-ter focus:border-ter focus:ring-0"
                    />
                  </label>

                  <div className="pt-2 sm:col-span-2">
                    <button
                      type="submit"
                      className="rounded-full bg-ter px-6 py-2.5 text-label-lg text-primary transition-opacity hover:opacity-80"
                    >
                      Save changes
                    </button>
                  </div>
                </form>
              </section>

              {/* Shipping addresses */}
              {session?.id && (
                <AddressForm
                  userId={session.id}
                  address={userProfile?.address}
                  onChanged={fetchProfile}
                />
              )}

              {/* Change password */}
              <section className="rounded-2xl border border-border bg-sub p-6">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                    <div>
                      <h2 className="font-title text-title-lg text-ter">
                        Change password
                      </h2>
                      <p className="mt-0.5 text-body-md text-muted">
                        Update your account password
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-primary px-5 py-2 text-label-lg text-ter transition-colors group-open:bg-hover">
                      Update password
                    </span>
                  </summary>

                  <form className="mt-5 grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-3">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-sm text-muted">Current password</span>
                      <input type="password" placeholder="••••••••" className="rounded-lg border border-border bg-sub px-4 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:ring-0" />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-sm text-muted">New password</span>
                      <input type="password" placeholder="••••••••" className="rounded-lg border border-border bg-sub px-4 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:ring-0" />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-sm text-muted">Confirm password</span>
                      <input type="password" placeholder="••••••••" className="rounded-lg border border-border bg-sub px-4 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:ring-0" />
                    </label>

                    <div className="flex gap-3 sm:col-span-3">
                      <button type="submit" className="rounded-full bg-ter px-6 py-2.5 text-label-lg text-primary transition-colors duration-200 hover:opacity-90">
                        Save password
                      </button>
                      <button type="reset" className="rounded-full border border-border bg-sub px-6 py-2.5 text-label-lg text-ter transition-colors duration-200 hover:bg-hover">
                        Cancel
                      </button>
                    </div>
                  </form>
                </details>
              </section>

              {/* Danger zone */}
              <div className="flex flex-col justify-between gap-3 px-2 pt-2 sm:flex-row sm:items-center">
                <p className="text-body-md text-muted">
                  Need to close your account?
                </p>
                <button
                  type="button"
                  className="text-left text-body-md text-muted underline underline-offset-4 transition-colors hover:text-ter"
                >
                  Delete account
                </button>
              </div>

            </div>
          </div>
        </motion.section>
      ) : (
        <motion.div
          key="spinner"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <Spinner />
        </motion.div>
      )}
    </main>
  );
}
