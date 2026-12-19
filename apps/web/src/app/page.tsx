import { ArrowUpRight, Plus, Search } from "lucide-react";

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-16 md:px-12">
      <header className="flex items-center justify-between border-b border-border pb-5">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center bg-primary text-lg font-semibold text-white">
            L
          </div>

          <span className="text-lg font-semibold tracking-tight">Leona AI</span>
        </div>

        <span className="font-mono text-xs text-muted">v0.1.0</span>
      </header>

      <section className="py-16">
        <p className="mb-4 text-xs font-medium uppercase tracking-widest text-muted">
          Platform foundation
        </p>

        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-5xl">
          Growth, intelligently orchestrated.
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
          A unified operating system for research, content, distribution,
          automation and revenue.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button className="inline-flex h-10 items-center gap-2 rounded-sm bg-primary px-4 font-medium text-primary-foreground transition-colors hover:bg-primary-hover">
            <Plus size={16} />
            Create workspace
          </button>

          <button className="inline-flex h-10 items-center gap-2 rounded-sm border border-border-strong px-4 font-medium transition-colors hover:bg-surface-hover">
            View documentation
            <ArrowUpRight size={14} />
          </button>
        </div>
      </section>

      <section className="border-t border-border py-8">
        <h2 className="mb-5 text-lg font-semibold">Workspaces</h2>

        <div className="mb-6 flex h-10 max-w-sm items-center gap-3 rounded-sm border border-border bg-surface px-3 focus-within:border-primary">
          <Search size={16} className="text-muted" />

          <input
            type="search"
            placeholder="Search workspaces..."
            aria-label="Search workspaces"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted focus-visible:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border text-xs text-muted">
                <th className="py-3 font-medium">Name</th>
                <th className="py-3 font-medium">Status</th>
                <th className="py-3 font-medium">Access</th>
              </tr>
            </thead>

            <tbody>
              <tr className="border-b border-border">
                <td className="py-4 font-medium">Leona Workspace</td>
                <td className="py-4">
                  <span className="flex items-center gap-2 text-warning">
                    <span className="size-1.5 rounded-full bg-warning" />
                    In development
                  </span>
                </td>
                <td className="py-4 text-muted">Preview</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <footer className="mt-12 border-t border-border py-5 text-xs text-muted">
        Leona AI — Development environment
      </footer>
    </main>
  );
}
