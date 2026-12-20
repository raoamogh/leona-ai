import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <section className="flex min-h-dvh flex-col px-6 py-8 sm:px-12 lg:px-16">
        <header>
          <span className="text-3xl font-semibold tracking-tighter">
            leona
            <span className="text-primary">.</span>
          </span>
        </header>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">
            <p className="mb-4 text-xs font-medium uppercase tracking-widest text-primary">
              Workspace access
            </p>

            <h1 className="text-3xl font-semibold tracking-tight">
              Welcome back.
            </h1>

            <p className="mb-8 mt-3 text-sm leading-relaxed text-muted">
              Sign in to manage your workspaces, campaigns and growth
              operations.
            </p>

            <LoginForm />

            <p className="mt-7 text-xs leading-relaxed text-muted">
              Access is managed by your organization. Contact your administrator
              if you need an account.
            </p>
          </div>
        </div>

        <footer className="border-t border-border pt-5 text-xs text-muted">
          © 2026 Leona AI
        </footer>
      </section>

      <section className="relative hidden flex-col justify-between border-l border-border bg-surface-secondary p-16 lg:flex">
        <p className="text-xs font-medium uppercase tracking-widest text-muted">
          Growth operating system
        </p>

        <div>
          <h2 className="max-w-xl text-5xl font-medium leading-tight tracking-tight">
            Research.
            <br />
            Create.
            <br />
            Distribute.
            <br />
            <span className="text-primary">Grow.</span>
          </h2>

          <p className="mt-8 max-w-sm text-sm leading-relaxed text-muted">
            Manage research, content, distribution, automation and revenue
            across your entire operation.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-border-strong pt-6">
          {[
            ["01", "Intelligence"],
            ["02", "Execution"],
            ["03", "Performance"],
          ].map(([number, label]) => (
            <div key={number}>
              <p className="text-xs text-muted">{number}</p>

              <p className="mt-2 text-sm font-medium">{label}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
