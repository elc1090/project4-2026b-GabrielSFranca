import type { Movie, Tv } from "@/app/lib/types/types";
import Image from "next/image";
import Link from "next/link";
import {obterURLPoster} from "@/app/lib/services/tmdb";
import styles from "./Card.module.css";

type Props= 
    | {
        item: Movie;
        tipo: "movie";
    } | {
        item: Tv;
        tipo: "tv";
    }

export function Card({item, tipo}: Props){

    const ehFilme=tipo === "movie"
    const titulo=ehFilme? item.title : item.name;
    const dataLancamento=ehFilme 
        ? item.release_date
        : item.first_air_date

    const ano=dataLancamento?.slice(0,4) || "Sem ano"
    const href = ehFilme ? `/filmes/${item.id}` : `/series/${item.id}`;

    const poster=obterURLPoster(item.poster_path);

    return(
        <Link 
            href={href}
            className={styles.linkCard}
        >{poster ? (
            <Image 
                className={styles.poster}
                src={poster}
                alt={`Poster de ${titulo}`}
                width={342}
                height={513}
            />
        ) : (
            <div className={styles.posterFallback}>sem poster</div>
        )}
        <span className={styles.titulo}>{titulo}</span>
        <span className={styles.ano}>{ano}</span>
        </Link>
    )
}