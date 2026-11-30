import Image from "next/image";
import Link from "next/link";

import type{ Movie, Tv} from "@/app/lib/types/types"

import { obterURLPoster } from "@/app/lib/services/tmdb";

import styles from "./MediaCard.module.css";

type Props =
  | {
      item: Movie;
      mediaType: "movie";
    }
  | {
      item: Tv;
      mediaType: "tv";
    };

export function MediaCard({ item, mediaType }: Props) {
  const isMovie = mediaType === "movie";

  const title = isMovie ? item.title : item.name;

  const date = isMovie
    ? item.release_date
    : item.first_air_date;

  const year = date?.slice(0, 4) || "Sem ano";

  const href = isMovie
    ? `/filmes/${item.id}`
    : `/series/${item.id}`;

  const poster = obterURLPoster(item.poster_path);

  return (
    <Link href={href} className={styles.card}>
      <div className={styles.poster}>
        {poster ? (
          <Image
            src={poster}
            alt={`Pôster de ${title}`}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 180px"
            className={styles.image}
          />
        ) : (
          <div className={styles.noPoster}>
            Sem pôster disponível
          </div>
        )}

        {/* <span className={styles.rating}>
          ★ {item.vote_average.toFixed(1)}
        </span> */}
      </div>

      <div className={styles.info}>
        <h3>{title}</h3>
        <span>{year}</span>
      </div>
    </Link>
  );
}