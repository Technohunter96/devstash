import { SUPPORT_EMAIL } from "@/lib/constants/email";

// Copyright + support contact — Features/Pricing already live in the navbar, repeating them here was redundant.
// The prototype's Changelog/About/Blog/Privacy/Terms links point at pages that don't exist yet, so they're dropped too.
export function MarketingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="px-6 py-10 text-center">
      <p className="text-xs text-muted-foreground/70">&copy; {year} DevStash. All rights reserved.</p>
      <p className="mt-2 text-xs text-muted-foreground/70">
        Need help?{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className="cursor-pointer underline underline-offset-2 hover:text-foreground">
          {SUPPORT_EMAIL}
        </a>
      </p>
    </footer>
  );
}