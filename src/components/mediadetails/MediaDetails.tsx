import Image from "next/image";
import { headers } from "next/headers";

import { auth } from "@/app/lib/auth";
import {
  getUserInteractionStatusByTmdbId,
} from "@/app/lib/data-access/library";
import {
  getMediaByTmdbId,
} from "@/app/lib/data-access/media";
import {
  getUserReview,
} from "@/app/lib/data-access/userReviews";
import {
  obterURLPoster,
} from "@/app/lib/services/tmdb";

import { AvaliacaoForm } from "@/components/avaliacaoform/AvaliacaoForm";

import type {
  TmdbCastMember,
  TmdbGenre,
} from "@/app/lib/types/types";


import { WatchedButton } from "../watchedbutton/WatchedButton";

import styles from "./MediaDetails.module.css";

type Props = {
  mediaType: "movie" | "tv";
  title: string;
  originalTitle: string;
  poster: string | null;
  year: string;
  duration: string | null;
  rating: number;
  voteCount: number;
  overview: string;
  director?: string | null;
  creators?: string[];
  genres: TmdbGenre[];
  cast: TmdbCastMember[];

  tmdbId: number;
};

export async function MediaDetails({
  tmdbId,
  mediaType,
  title,
  originalTitle,
  poster,
  year,
  duration,
  rating,
  voteCount,
  overview,
  director,
  creators = [],
  genres,
  cast,
}: Props) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const interaction = session?.user
    ? await getUserInteractionStatusByTmdbId(
        session.user.id,
        tmdbId,
        mediaType
      )
    : { fav: false, assistido: false };
  const savedMedia = session?.user
    ? await getMediaByTmdbId(tmdbId, mediaType)
    : null;
  const storedReview =
    session?.user && savedMedia
      ? await getUserReview(session.user.id, savedMedia.id)
      : null;
  const initialReview =
    storedReview?.nota != null
      ? {
          nota: storedReview.nota,
          titulo: storedReview.titulo ?? "",
          texto: storedReview.texto ?? "",
          updatedAt: storedReview.updatedAt.toISOString(),
        }
      : null;
  const isMovie = mediaType === "movie";

  return (
    <main className={styles.page}>
      {/* <section className={styles.hero}>
        {backdrop && (
          <Image
            src={backdrop}
            alt=""
            fill
            priority
            sizes="100vw"
            className={styles.backdrop}
          />
        )}
      </section> */}

      <article className={styles.content}>
        <div className={styles.poster}>
          {poster ? (
            <Image
              src={poster}
              alt={`Pôster de ${title}`}
              width={500}
              height={750}
              priority
              sizes="(max-width: 600px) 42vw, 300px"
            />
          ) : (
            <div className={styles.noPoster}>
              Sem pôster disponível
            </div>
          )}
        </div>

        <div className={styles.information}>
          <span className={styles.mediaType}>
            {isMovie ? "FILME" : "SÉRIE"}
          </span>

          <h1>{title}</h1>

          {originalTitle && originalTitle !== title && (
            <p className={styles.originalTitle}>
              {originalTitle}
            </p>
          )}

          <div className={styles.metadata}>
            <span>{year}</span>

            <span>
              {isMovie ? "Filme" : "Série"}
            </span>

            {duration && <span>{duration}</span>}

            {isMovie && director && (
              <span>Direção: {director}</span>
            )}

            {!isMovie && creators.length > 0 && (
              <span>Criada por: {creators.join(", ")}</span>
            )}
          </div>

          <div className={styles.rating}>
            <span>★</span>
            <strong>{rating.toFixed(1)}</strong>
            <small>
              / 10 · {voteCount.toLocaleString("pt-BR")} avaliações
            </small>
          </div>

          <WatchedButton
            tmdbId={tmdbId}
            mediaType={mediaType}
            authenticated={Boolean(session?.user)}
            initialWatched={interaction.assistido}
            initialFavorite={interaction.fav}
          />

          <section className={styles.section}>
            <h2>Sua avaliação</h2>
            <AvaliacaoForm
              tmdbId={tmdbId}
              mediaType={mediaType}
              authenticated={Boolean(session?.user)}
              initialReview={initialReview}
            />
          </section>

          <section className={styles.section}>
            <h2>Sinopse</h2>
            <p>
              {overview || "Sinopse não disponível."}
            </p>
          </section>

          {genres.length > 0 && (
            <section className={styles.section}>
              <h2>Gêneros</h2>

              <div className={styles.genres}>
                {genres.map((genre) => (
                  <span key={genre.id}>
                    {genre.name}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>

      {cast.length > 0 && (
        <section className={styles.cast}>
          <h2>Elenco principal</h2>

          <div className={styles.castGrid}>
            {cast.map((person) => {
              const profile = obterURLPoster(
                person.profile_path,
                "w185"
              );

              return (
                <div key={person.id} className={styles.castMember}>
                  {profile ? (
                    <Image
                      src={profile}
                      alt={person.name}
                      width={90}
                      height={135}
                    />
                  ) : (
                    <div className={styles.noProfile}>
                      Sem foto
                    </div>
                  )}

                  <strong>{person.name}</strong>
                  <span>{person.character}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}