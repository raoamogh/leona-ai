import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <div className="w-full max-w-md">
        <Link href="/" className="text-2xl font-semibold tracking-[-0.06em]">
          leona<span className="text-primary">.</span>
        </Link>

        <div className="mt-12 border-t border-border pt-8">
          <p className="font-mono text-xs text-muted">ERROR 404</p>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight">
            Page not found.
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            The page you are looking for does not exist or may have been moved.
          </p>

          <Button asChild className="mt-6">
            <Link href="/overview">
              <ArrowLeft size={16} />
              Return to workspace
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
