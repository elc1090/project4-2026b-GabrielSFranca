import Image from "next/image";

import {
  obterURLPoster,
} from "@/app/lib/services/tmdb";

import type {
  TmdbMovieDetails,
  TmdbTvDetails,
} from "@/app/lib/types/types";

import styles from "./MediaDetails.module.css";

type Props =
  | {
      mediaType: "movie";
      data: TmdbMovieDetails;
    }
  | {
      mediaType: "tv";
      data: TmdbTvDetails;
    };

function formatRuntime(minutes: number | null | undefined) {
  if (!minutes) return null;

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  return hours > 0
    ? `${hours}h ${remaining}min`
    : `${minutes}min`;
}

export function MediaDetails(props: Props) {
  const isMovie = props.mediaType === "movie";
  const data = props.data;

  const title =
    props.mediaType === "movie"
      ? props.data.title
      : props.data.name;

  const originalTitle =
    props.mediaType === "movie"
      ? props.data.original_title
      : props.data.original_name;

  const releaseDate =
    props.mediaType === "movie"
      ? props.data.release_date
      : props.data.first_air_date;

  const duration =
    props.mediaType === "movie"
      ? formatRuntime(props.data.runtime)
      : formatRuntime(props.data.episode_run_time[0]);

  const director = props.mediaType === "movie"
    ? props.data.credits?.crew.find(
        (person) => person.job === "Director"
      )?.name
    : null;

  const poster = obterURLPoster(data.poster_path, "w500");
//   const backdrop = obterURLBackdrop(data.backdrop_path);

  const year = releaseDate?.slice(0, 4) || "Ano não informado";

  const cast = data.credits?.cast.slice(0, 8) ?? [];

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

          {originalTitle !== title && (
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
          </div>

          <div className={styles.rating}>
            <span>★</span>
            <strong>{data.vote_average.toFixed(1)}</strong>
            <small>
              / 10 · {data.vote_count.toLocaleString("pt-BR")} avaliações
            </small>
          </div>

          <section className={styles.section}>
            <h2>Sinopse</h2>
            <p>
              {data.overview || "Sinopse não disponível."}
            </p>
          </section>

          {data.genres.length > 0 && (
            <section className={styles.section}>
              <h2>Gêneros</h2>

              <div className={styles.genres}>
                {data.genres.map((genre) => (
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