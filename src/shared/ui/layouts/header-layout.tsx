"use client"
import ModalAuth from '@/features/auth/components/ModalAuth';
import { useAuth } from '@/features/contexts/auth/hook/useAuth';
import { useAppTheme } from '@/features/contexts/theme/hook/useAppTheme';
import { Check, Palette, Search, ShoppingBag, User, X } from 'lucide-react';
import Link from 'next/link';
import React, { useState } from 'react'

const navLinks = ["Home", "Products", "New In", "Stories"];

const HeaderLayout = () => {

  const { session } = useAuth();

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
            <Link
              href='/profile'
              className="flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 hover:bg-hover"
            >
                            <User size={20} />
            </Link>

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

          {!session && (
            <button
              onClick={() => setAuthOpen(true)}
              className="rounded-full bg-ter px-5 py-2 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90 cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {authOpen && (
        <ModalAuth
          setAuthMode={setAuthMode}
          setAuthOpen={setAuthOpen}
          isSignIn={isSignIn}
        />
      )}
    </header>
  )
}

export default HeaderLayout