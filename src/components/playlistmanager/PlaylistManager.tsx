"use client";

import Link from "next/link";
import { useActionState } from "react";

import {
  createPlaylistAction,
  deletePlaylistAction,
  renamePlaylistAction,
} from "@/app/actions/playlists";
import type { PlaylistActionState } from "@/app/lib/schemas/playlists";

import styles from "./PlaylistManager.module.css";

type PlaylistItem = {
  tmdbId: number;
  mediaType: "movie" | "tv";
  titulo: string;
};

export type PlaylistView = {
  id: string;
  nome: string;
  items: PlaylistItem[];
};

type Props = {
  playlists: PlaylistView[];
};

const initialState: PlaylistActionState = {
  status: "idle",
  message: "",
};

function ActionMessage({ state }: { state: PlaylistActionState }) {
  if (!state.message) return null;

  return (
    <p
      className={state.status === "error" ? styles.error : styles.success}
      role={state.status === "error" ? "alert" : "status"}
      aria-live="polite"
    >
      {state.message}
    </p>
  );
}

function CreatePlaylistForm() {
  const [state, action, isPending] = useActionState(
    createPlaylistAction,
    initialState
  );

  return (
    <form action={action} className={styles.createForm}>
      <label htmlFor="new-playlist-name">Nova playlist</label>
      <div className={styles.createControls}>
        <input
          id="new-playlist-name"
          name="name"
          type="text"
          minLength={1}
          maxLength={80}
          placeholder="Ex.: Para assistir"
          required
        />
        <button type="submit" disabled={isPending}>
          {isPending ? "Criando..." : "Criar playlist"}
        </button>
      </div>
      <ActionMessage state={state} />
    </form>
  );
}

function PlaylistCard({ playlist }: { playlist: PlaylistView }) {
  const [renameState, renameAction, isRenaming] = useActionState(
    renamePlaylistAction,
    initialState
  );
  const [deleteState, deleteAction, isDeleting] = useActionState(
    deletePlaylistAction,
    initialState
  );

  return (
    <article className={styles.playlist}>
      <div className={styles.playlistHeader}>
        <div>
          <h2>{playlist.nome}</h2>
          <p>
            {playlist.items.length}{" "}
            {playlist.items.length === 1 ? "título" : "títulos"}
          </p>
        </div>

        <form action={deleteAction} className={styles.deleteForm}>
          <input type="hidden" name="playlistId" value={playlist.id} />
          <button type="submit" disabled={isDeleting || isRenaming}>
            {isDeleting ? "Apagando..." : "Apagar"}
          </button>
        </form>
      </div>

      <form action={renameAction} className={styles.renameForm}>
        <input type="hidden" name="playlistId" value={playlist.id} />
        <label htmlFor={`playlist-name-${playlist.id}`}>Renomear playlist</label>
        <div className={styles.renameControls}>
          <input
            id={`playlist-name-${playlist.id}`}
            name="name"
            type="text"
            defaultValue={playlist.nome}
            minLength={1}
            maxLength={80}
            required
          />
          <button type="submit" disabled={isRenaming || isDeleting}>
            {isRenaming ? "Salvando..." : "Salvar nome"}
          </button>
        </div>
        <ActionMessage state={renameState} />
        <ActionMessage state={deleteState} />
      </form>

      {playlist.items.length > 0 ? (
        <ul className={styles.items}>
          {playlist.items.map((item) => (
            <li key={`${item.mediaType}-${item.tmdbId}`}>
              <Link
                href={
                  item.mediaType === "movie"
                    ? `/filmes/${item.tmdbId}`
                    : `/series/${item.tmdbId}`
                }
              >
                {item.titulo}
              </Link>
              <span>{item.mediaType === "movie" ? "Filme" : "Série"}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.emptyPlaylist}>
          Esta playlist ainda não tem títulos.
        </p>
      )}
    </article>
  );
}

export function PlaylistManager({ playlists }: Props) {
  return (
    <div className={styles.manager}>
      <CreatePlaylistForm />

      {playlists.length > 0 ? (
        <section className={styles.playlists} aria-label="Suas playlists">
          {playlists.map((playlist) => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
          ))}
        </section>
      ) : (
        <p className={styles.emptyState}>
          Você ainda não criou playlists. Crie uma acima para começar.
        </p>
      )}
    </div>
  );
}
