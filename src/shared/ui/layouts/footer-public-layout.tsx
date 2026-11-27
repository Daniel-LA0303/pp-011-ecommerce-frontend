import React from 'react'

const FooterPublicLayout = () => {
  return (
    <footer className="border-t border-border bg-primary py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 sm:flex-row lg:px-8">
        <a href="/" className="text-title-md">Studio Shop</a>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6 text-body-md text-muted">
          {["Products", "Stories", "Shipping", "Contact"].map((l) => (
            <a key={l} href="#" className="transition-colors duration-200 hover:text-ter">{l}</a>
          ))}
        </nav>
        <p className="text-body-md text-muted">© 2026 Studio Shop</p>
      </div>
    </footer>
  );
};

export default FooterPublicLayout;