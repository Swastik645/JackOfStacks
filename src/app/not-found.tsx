import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StackSuitPip } from "@/components/BrandMark";

export default function NotFound() {
  return (
    <main className="editorial-grid flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center text-ink">
      <StackSuitPip className="h-8 w-8" accentColor="#8E7A55" coreColor="#FAF9F5" />
      <p className="mt-5 font-mono text-[10px] tracking-[0.24em] text-brass uppercase">
        Error 404
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-6xl">
        Card not found in the deck.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-slate">
        The page you requested doesn&apos;t exist or may have been moved. Head back to the studio homepage to continue exploring.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-canvas transition-colors hover:bg-ink-soft"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Homepage
      </Link>
    </main>
  );
}
