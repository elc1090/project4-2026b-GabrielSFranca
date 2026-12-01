import { auth } from "@/app/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import {
  getPlaylistById,
  getUserPlaylists,
} from "@/app/lib/data-access/playlists";
import {
  PlaylistManager,
  type PlaylistView,
} from "@/components/playlistmanager/PlaylistManager";

import styles from "./page.module.css";

async function BibliotecaContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const savedPlaylists = await getUserPlaylists(session.user.id);
  const playlists = (
    await Promise.all(
      savedPlaylists.map(async (playlist) => {
        const details = await getPlaylistById(
          session.user.id,
          playlist.id
        );

        if (!details) return null;

        return {
          id: details.id,
          nome: details.nome,
          items: details.items.map((item) => ({
            tmdbId: item.tmdbId,
            mediaType: item.mediaType,
            titulo: item.titulo,
          })),
        } satisfies PlaylistView;
      })
    )
  ).filter((playlist) => playlist !== null);

  return (
    <section className={styles.page} aria-labelledby="playlists-heading">
      <header className={styles.heading}>
        <p>Olá, {session.user.name}!</p>
        <h1 id="playlists-heading">Suas playlists</h1>
        <p>Crie e organize coleções de filmes e séries.</p>
      </header>
      <PlaylistManager playlists={playlists} />
    </section>
  );
}

export default function BibliotecaPage() {
  return (
    <Suspense
      fallback={
        <section>
          <h1>Suas playlists</h1>
          <p>Carregando playlists...</p>
        </section>
      }
    >
      <BibliotecaContent />
    </Suspense>
  );
}