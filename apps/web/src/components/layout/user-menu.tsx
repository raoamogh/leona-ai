"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { UserRound, Settings, LogOut, UsersRound } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import { createClient } from "@/lib/supabase/client";

export function UserMenu() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? "");
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? "");
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signOut() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signOut();

      if (error) {
        setError("Sign out failed. Please retry.");
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setError("Sign out failed. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account menu"
          className="flex h-8 w-8 items-center justify-center border border-border bg-surface-secondary text-primary hover:bg-surface-hover"
        >
          {email ? (
            <span className="text-xs font-semibold uppercase">
              {email.slice(0, 2)}
            </span>
          ) : (
            <UserRound size={16} />
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>
          <p className="text-sm font-medium">My account</p>

          <p className="mt-1 truncate text-xs font-normal text-muted">
            {email || "Loading account..."}
          </p>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings size={15} />
            Settings
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link href="/team">
            <UsersRound size={15} />
            Team & permissions
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {error && (
          <p role="alert" className="px-2 py-1 text-xs text-danger">
            {error}
          </p>
        )}

        <DropdownMenuItem
          disabled={loading}
          onSelect={(event) => {
            event.preventDefault();
            void signOut();
          }}
        >
          <LogOut size={15} />

          {loading ? "Signing out..." : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
