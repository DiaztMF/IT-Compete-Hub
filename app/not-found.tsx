import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-canvas text-fg flex items-center justify-center p-6 text-center">
      <div className="max-w-md space-y-4">
        <h2 className="text-2xl font-bold text-fg">404 - Page Not Found</h2>
        <p className="text-xs text-fg-muted">
          The requested competition or page could not be located.
        </p>
        <Link
          href="/"
          className="inline-block px-4 py-2.5 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 active:scale-[0.98]"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
