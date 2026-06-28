import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function HomePage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Nav */}
      <nav className="border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-foreground flex items-center justify-center">
            <span className="text-background text-xs font-bold">A</span>
          </div>
          <span className="font-semibold text-foreground tracking-tight">AjaDocs</span>
        </div>
        <Link
          href="/login"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Sign in →
        </Link>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 text-xs text-muted-foreground border border-border rounded-full px-3 py-1.5 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            Production-ready document editor
          </div>

          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-foreground leading-tight">
            Documents that
            <br />
            <span className="text-muted-foreground">move fast.</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-md mx-auto leading-relaxed">
            Write, share, and collaborate on documents with a clean editor,
            instant autosave, and granular permissions.
          </p>

          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-foreground text-background px-5 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Get started
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground px-5 py-2.5 rounded-lg text-sm transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mt-20 text-left">
          {[
            {
              title: "Rich text editing",
              desc: "Tiptap-powered editor with headings, lists, quotes, and code.",
            },
            {
              title: "Instant autosave",
              desc: "Changes persist automatically with debounced saving and live status.",
            },
            {
              title: "Granular sharing",
              desc: "Share documents as viewer or editor. Revoke access anytime.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="p-4 rounded-xl border border-border bg-card"
            >
              <h3 className="text-sm font-semibold text-foreground mb-1">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-4 text-center text-xs text-muted-foreground">
        AjaDocs · Built for the Ajaia AI-Native Full Stack Assessment
      </footer>
    </div>
  );
}
