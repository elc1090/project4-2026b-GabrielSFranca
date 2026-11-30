"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { authClient } from "@/app/lib/auth-client";
import { BarraPesquisa } from "@/components/barrapesquisa/BarraPesquisa";

import styles from "./Header.module.css";

export function Header() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const [isAuthPending, setIsAuthPending] = useState(false);
  const [authError, setAuthError] = useState("");
  const { data: session, isPending: isSessionPending } = authClient.useSession();

  async function handleGoogleLogin() {
    setIsAuthPending(true);
    setAuthError("");

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/biblioteca",
      });

      if (error) {
        setAuthError(error.message ?? "Não foi possível iniciar o login com Google.");
      }
    } catch (cause) {
      setAuthError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível iniciar o login com Google.",
      );
    } finally {
      setIsAuthPending(false);
    }
  }

  async function handleSignOut() {
    setIsAuthPending(true);
    setAuthError("");

    try {
      const { error } = await authClient.signOut();

      if (error) {
        setAuthError(error.message ?? "Não foi possível sair da conta.");
        return;
      }

      router.refresh();
    } catch (cause) {
      setAuthError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível sair da conta.",
      );
    } finally {
      setIsAuthPending(false);
    }
  }

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <span className={styles.logo}>CineApp</span>

        <div className={styles.search}>
          <BarraPesquisa
            termo={query}
            carregando={isPending}
            onQueryChange={setQuery}
            onSubmit={(event) => {
              event.preventDefault();
              const searchTerm = query.trim();

              if (!searchTerm) return;

              startTransition(() => {
                router.push(`/?query=${encodeURIComponent(searchTerm)}`);
              });
            }}
          />
        </div>

        <div className={styles.accountControls}>
          {session?.user ? (
            <details className={styles.account}>
              <summary className={styles.accountTrigger}>Minha Conta</summary>
              <div className={styles.accountMenu}>
                <p className={styles.accountName}>{session.user.name}</p>
                <p className={styles.accountEmail}>{session.user.email}</p>
                <p className={styles.accountStatus}>
                  {session.user.emailVerified
                    ? "E-mail verificado"
                    : "E-mail não verificado"}
                </p>
                {authError && (
                  <p className={styles.authError} role="alert">
                    {authError}
                  </p>
                )}
                <button
                  type="button"
                  className={styles.signOutButton}
                  onClick={handleSignOut}
                  disabled={isAuthPending}
                >
                  {isAuthPending ? "Saindo..." : "Sair da conta"}
                </button>
              </div>
            </details>
          ) : (
            <div className={styles.signIn}>
              <button
                type="button"
                className={styles.googleButton}
                onClick={handleGoogleLogin}
                disabled={isSessionPending || isAuthPending}
              >
                {isAuthPending ? "Conectando..." : "Continuar com Google"}
              </button>
              {authError && (
                <p className={styles.authError} role="alert">
                  {authError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}