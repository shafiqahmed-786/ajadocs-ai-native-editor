import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Sign in — AjaDocs",
};

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <nav className="border-b border-border px-6 py-4">
        <a href="/" className="flex items-center gap-2 w-fit">
          <div className="w-7 h-7 rounded-md bg-foreground flex items-center justify-center">
            <span className="text-background text-xs font-bold">A</span>
          </div>
          <span className="font-semibold text-foreground tracking-tight">AjaDocs</span>
        </a>
      </nav>

      <main className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
            <p className="text-sm text-muted-foreground">Sign in to continue to AjaDocs</p>
          </div>

          <LoginForm />

          <div className="p-3 rounded-lg border border-border bg-muted/50 text-xs text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">Demo credentials</p>
            <p>owner@example.com / password123</p>
            <p>viewer@example.com / password123</p>
          </div>
        </div>
      </main>
    </div>
  );
}
