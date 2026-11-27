
export default function ProfilePage() {
  const inputClass =
    "rounded-lg border border-border bg-sub px-4 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:ring-0";

  const buttonPrimary =
    "rounded-full bg-ter px-6 py-2.5 text-label-lg text-primary transition-colors duration-200 hover:opacity-90";

  const buttonSecondary =
    "rounded-full border border-border bg-sub px-6 py-2.5 text-label-lg text-ter transition-colors duration-200 hover:bg-hover";

  return (
    <main className="flex-1">

      {/* Account content */}
      <section className="bg-primary py-12 lg:py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-10 px-6 lg:flex-row lg:px-8">

          <div className="flex w-full min-w-0 flex-1 flex-col gap-6">

            {/* Personal information */}
            <section className="flex flex-col gap-5 rounded-2xl border border-border bg-sub p-6">
              <h2 className="font-title text-title-lg text-ter">
                Personal information
              </h2>

              <form className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-sm text-muted">First name</span>
                  <input type="text" placeholder="First name" className={inputClass} />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-label-sm text-muted">Last name</span>
                  <input type="text" placeholder="Last name" className={inputClass} />
                </label>

                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <span className="text-label-sm text-muted">Email</span>
                  <input type="email" placeholder="Email address" className={inputClass} />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-label-sm text-muted">Phone</span>
                  <input type="tel" placeholder="Phone number" className={inputClass} />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-label-sm text-muted">Date of birth</span>
                  <input type="date" className={inputClass} />
                </label>

                <div className="pt-2 sm:col-span-2">
                  <button
                    type="submit"
                    disabled
                    className="cursor-not-allowed rounded-full bg-disabled px-6 py-2.5 text-label-lg text-muted"
                  >
                    Save changes
                  </button>
                </div>
              </form>
            </section>

            {/* Shipping addresses */}
            <section className="flex flex-col gap-5 rounded-2xl border border-border bg-sub p-6">
              <h2 className="font-title text-title-lg text-ter">
                Shipping addresses
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {/* Address card */}
                <article className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-primary p-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-title text-title-md text-ter">Home</span>
                      <span className="rounded-full bg-selected px-2.5 py-0.5 text-label-sm text-ter">
                        Default
                      </span>
                    </div>
                    <p className="mt-1 text-body-md text-muted">
                      Shipping address
                    </p>
                    <p className="text-label-sm text-muted">Phone number</p>
                  </div>

                  <div className="flex items-center gap-4 text-label-sm">
                    <button type="button" className="text-ter transition-colors hover:text-muted">
                      Edit
                    </button>
                    <button type="button" className="text-muted transition-colors hover:text-ter">
                      Remove
                    </button>
                  </div>
                </article>

                {/* Address card */}
                <article className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-primary p-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-title text-title-md text-ter">Work</span>
                    <p className="mt-1 text-body-md text-muted">
                      Shipping address
                    </p>
                    <p className="text-label-sm text-muted">Phone number</p>
                  </div>

                  <div className="flex items-center gap-4 text-label-sm">
                    <button type="button" className="text-ter transition-colors hover:text-muted">
                      Edit
                    </button>
                    <button type="button" className="text-muted transition-colors hover:text-ter">
                      Remove
                    </button>
                  </div>
                </article>
              </div>

              {/* Add address */}
              <details className="rounded-xl border border-dashed border-border bg-primary p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-label-lg text-ter">
                  <span className="flex items-center gap-2">
                    <span className="text-lg">+</span>
                    Add new address
                  </span>
                  <span className="text-label-sm text-muted">Expand form</span>
                </summary>

                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="text-label-sm text-muted">Full name</span>
                    <input type="text" placeholder="Full name" className={inputClass} />
                  </label>

                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="text-label-sm text-muted">Street</span>
                    <input type="text" placeholder="Street address" className={inputClass} />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-muted">City</span>
                    <input type="text" placeholder="City" className={inputClass} />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-muted">State</span>
                    <input type="text" placeholder="State" className={inputClass} />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-muted">Postal code</span>
                    <input type="text" placeholder="Postal code" className={inputClass} />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-muted">Country</span>
                    <input type="text" placeholder="Country" className={inputClass} />
                  </label>

                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="text-label-sm text-muted">Phone</span>
                    <input type="tel" placeholder="Phone number" className={inputClass} />
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 sm:col-span-2">
                    <input type="checkbox" className="rounded border-border bg-sub text-ter focus:ring-0" />
                    <span className="text-body-md text-ter">Set as default address</span>
                  </label>

                  <div className="flex gap-3 sm:col-span-2">
                    <button type="button" className={buttonPrimary}>
                      Save address
                    </button>
                    <button type="reset" className={buttonSecondary}>
                      Cancel
                    </button>
                  </div>
                </div>
              </details>
            </section>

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
                    <input type="password" placeholder="••••••••" className={inputClass} />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-label-sm text-muted">New password</span>
                    <input type="password" placeholder="••••••••" className={inputClass} />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-label-sm text-muted">Confirm password</span>
                    <input type="password" placeholder="••••••••" className={inputClass} />
                  </label>

                  <div className="flex gap-3 sm:col-span-3">
                    <button type="submit" className={buttonPrimary}>
                      Save password
                    </button>
                    <button type="reset" className={buttonSecondary}>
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
      </section>
    </main>
  );
}
