import type { ReactNode } from "react";

import BrandLogo from "@/components/brand/logo";

export default function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh grid-rows-[auto_1fr] lg:grid-cols-[42%_1fr] lg:grid-rows-1">
      <div className="relative isolate overflow-hidden bg-brand-panel px-5 py-6 text-brand-panel-foreground sm:px-8 lg:px-12 lg:py-10">
        <div aria-hidden="true" className="registry-grid" />
        <BrandLogo href="/" />
        <p className="mt-5 font-heading text-4xl leading-[0.92] tracking-tight sm:text-5xl lg:mt-[clamp(5rem,17vh,10rem)] lg:text-[clamp(4rem,7.5vw,7rem)]">
          Student <br className="hidden lg:block" />
          Registry
        </p>
      </div>
      <div className="grid items-start justify-items-center px-5 py-10 sm:px-8 lg:items-center lg:py-12">
        <section aria-labelledby="sign-in-heading" className="w-full max-w-95">
          {children}
        </section>
      </div>
    </main>
  );
}
