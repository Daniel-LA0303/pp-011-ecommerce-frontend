"use client"
import { useAppTheme } from '@/features/contexts/theme/hook/useAppTheme';
import { Check, Palette, Search, ShoppingBag, User, X } from 'lucide-react';
import React, { useState } from 'react'

const navLinks = ["Home", "Products", "New In", "Stories"];

const HeaderLayout = () => {

  const { theme, setTheme, themes, mounted } = useAppTheme();
  const [themeOpen, setThemeOpen] = useState(false);
  //const [cartCount, setCartCount] = useState(0);
  //const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [authOpen, setAuthOpen] = useState(false);

    const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");

      const isSignIn = authMode === "signin";

  // --- Functions ---
  // Adds the quantity chosen on the card to the cart (defaults to 1)
  //const addToCart = (id: string) => {
  //    setCartCount((prev) => prev + (quantities[id] ?? 1));
  //};

  // Stores the input quantity, clamped between 1 and the available stock
  //const changeQty = (p: Product, value: string) => {
  //setQuantities((prev) => ({ ...prev, [p.productId]: qty }));
  //};

  return (
    <header className="bg-sub">
      <div className="mx-auto flex h-16 items-center justify-between gap-4 px-6 lg:px-8">
        <a href="/" className="shrink-0 text-title-lg tracking-tight">
          Studio Shop
        </a>

        {/* Center menu (hidden on mobile) */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link, i) => (
            <a
              key={link}
              href="#"
              className={`rounded-full px-4 py-2 text-body-md transition-colors duration-200 ${i === 0 ? "bg-selected" : "hover:bg-hover"
                }`}
            >
              {link}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-4">
          <div className="flex items-center gap-2">
            <button aria-label="Search" className="flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 hover:bg-hover">
              <Search size={20} />
            </button>
            <button aria-label="Profile" className="flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 hover:bg-hover">
              <User size={20} />
            </button>

            {/* Cart with counter */}
            <button aria-label={`Cart with 8 items`} className="relative flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 hover:bg-hover">
              <ShoppingBag size={20} />
              {8 > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-ter px-1 text-label-sm text-primary tabular-nums">
                  {8}
                </span>
              )}
            </button>

            {/* ---- Theme switch ----
                  Could be a component: <ThemeSwitcher /> */}
            <div className="relative">
              <button
                aria-label="Change theme"
                onClick={() => setThemeOpen((v) => !v)}
                className="flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 hover:bg-hover"
              >
                <Palette size={20} />
              </button>

              {themeOpen && (
                <div className="absolute right-0 top-12 z-40 w-52 rounded-2xl border border-border bg-primary p-2">
                  {themes.map((t) => (
                    <button
                      key={t.name}
                      onClick={() => {
                        setTheme(t.name);
                        setThemeOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-body-md transition-colors duration-200 ${mounted && theme === t.name ? "bg-selected" : "hover:bg-hover"
                        }`}
                    >
                      {/* Swatch with the theme's 3 colors */}
                      <span className="flex -space-x-1.5">
                        {t.swatch.map((c) => (
                          <span key={c} className="h-4 w-4 rounded-full border border-border" style={{ backgroundColor: c }} />
                        ))}
                      </span>
                      <span className="flex-1">{t.label}</span>
                      {mounted && theme === t.name && <Check size={16} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setAuthOpen(true)}
            className="rounded-full bg-ter px-5 py-2 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90"
          >
            Sign In
          </button>
        </div>
      </div>

      {authOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ter/40 p-6" role="dialog" aria-modal="true">
          <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-border bg-primary p-8">
            <header className="flex items-center justify-between">
              <h2 className="text-title-lg">{isSignIn ? "Welcome back" : "Create account"}</h2>
              <button onClick={() => setAuthOpen(false)} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors duration-200 hover:bg-hover hover:text-ter">
                <X size={20} />
              </button>
            </header>

            {/* Sign In / Sign Up toggle */}
            <div className="grid grid-cols-2 rounded-full bg-sub p-1">
              <button
                onClick={() => setAuthMode("signin")}
                className={`rounded-full py-2 text-label-lg transition-colors duration-200 ${isSignIn ? "bg-primary text-ter" : "text-muted hover:text-ter"}`}
              >
                Sign In
              </button>
              <button
                onClick={() => setAuthMode("signup")}
                className={`rounded-full py-2 text-label-lg transition-colors duration-200 ${!isSignIn ? "bg-primary text-ter" : "text-muted hover:text-ter"}`}
              >
                Sign Up
              </button>
            </div>

            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                setAuthOpen(false);
              }}
            >
              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-muted">Email</span>
                <input type="email" placeholder="you@studio.com" className="w-full rounded-2xl border border-border bg-primary px-4 py-2.5 text-body-md placeholder:text-muted focus:border-ter focus:outline-none" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-muted">Password</span>
                <input type="password" placeholder="••••••••" className="w-full rounded-2xl border border-border bg-primary px-4 py-2.5 text-body-md placeholder:text-muted focus:border-ter focus:outline-none" />
              </label>
              <button type="submit" className="mt-2 w-full rounded-full bg-ter py-3 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90">
                {isSignIn ? "Sign In" : "Sign Up"}
              </button>
            </form>

            <p className="text-center text-body-md text-muted">
              {isSignIn ? "New to Studio Shop?" : "Already have an account?"}
              <button onClick={() => setAuthMode(isSignIn ? "signup" : "signin")} className="ml-1 text-ter underline underline-offset-4 transition-colors duration-200 hover:text-muted">
                {isSignIn ? "Create an account" : "Sign In"}
              </button>
            </p>
          </div>
        </div>
      )}
    </header>
  )
}

export default HeaderLayout