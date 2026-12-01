"use client";

import Link from "next/link";
import { useState } from "react";

import { setMediaInteractionAction } from "@/app/actions/library";

import styles from "./WatchedButton.module.css";

type Props = {
  tmdbId: number;
  mediaType: "movie" | "tv";
  authenticated: boolean;
  initialWatched: boolean;
  initialFavorite: boolean;
};

type InteractionField = "assistido" | "fav";

export function WatchedButton({
  tmdbId,
  mediaType,
  authenticated,
  initialWatched,
  initialFavorite,
}: Props) {
  const [watched, setWatched] = useState(initialWatched);
  const [favorite, setFavorite] = useState(initialFavorite);
  const [pending, setPending] = useState<InteractionField | null>(null);
  const [message, setMessage] = useState("");

  async function updateInteraction(
    field: InteractionField,
    currentValue: boolean
  ) {
    if (pending) return;

    const nextValue = !currentValue;
    setPending(field);
    setMessage("");

    try {
      const result = await setMediaInteractionAction(
        tmdbId,
        mediaType,
        field,
        nextValue
      );

      if (!result.success) {
        setMessage(result.message);
        return;
      }

      if (field === "assistido") {
        setWatched(result.value);
      } else {
        setFavorite(result.value);
      }

      setMessage(
        field === "assistido"
          ? result.value
            ? "Título marcado como assistido."
            : "Título removido dos assistidos."
          : result.value
            ? "Título adicionado aos favoritos."
            : "Título removido dos favoritos."
      );
    } catch {
      setMessage("Não foi possível atualizar sua biblioteca. Tente novamente.");
    } finally {
      setPending(null);
    }
  }

  if (!authenticated) {
    return (
      <div className={styles.loginPrompt}>
        <p>Entre na sua conta para marcar títulos como assistidos ou favoritos.</p>
        <Link href="/login">Entrar</Link>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <button
        type="button"
        onClick={() => updateInteraction("assistido", watched)}
        disabled={pending !== null}
        aria-pressed={watched}
        className={watched ? styles.watchedButton : styles.defaultButton}
      >
        {pending === "assistido"
          ? "Salvando..."
          : watched
            ? "Assistido"
            : "Marcar como assistido"}
      </button>

      <button
        type="button"
        onClick={() => updateInteraction("fav", favorite)}
        disabled={pending !== null}
        aria-pressed={favorite}
        className={favorite ? styles.favoriteButton : styles.defaultButton}
      >
        {pending === "fav"
          ? "Salvando..."
          : favorite
            ? "Favorito"
            : "Adicionar aos favoritos"}
      </button>

      <p role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}