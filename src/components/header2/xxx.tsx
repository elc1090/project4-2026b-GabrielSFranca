"use client";

import Form from "next/form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { authClient } from "@/app/lib/auth-client";

import styles from "./Header.module.css";

export function Header() {
  const router = useRouter();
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
        setAuthError(
          error.message ?? "Não foi possível iniciar o login com Google.",
        );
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
        <Link href="/" className={styles.logo}>
          CineApp
        </Link>

        <Form
          action="/pesquisa"
          className={styles.searchForm}
          aria-label="Buscar filmes e séries"
        >
          <input
            type="search"
            name="query"
            placeholder="Ex.: Interestelar"
            aria-label="Título do filme ou série"
            className={styles.searchInput}
            required
          />
          <button type="submit" className={styles.searchButton}>
            Buscar
          </button>
        </Form>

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