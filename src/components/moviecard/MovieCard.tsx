import type { TMovieResponse } from "@/app/lib/types/types";
import Image from "next/image";
import Link from "next/link";
import {IMAGEM_URL, anoLancFilme} from "@/app/lib/services/tmdb";
import styles from "./MovieCard.module.css";

interface MovieCardProps{
    movie: TMovieResponse;
    href: string;
}

export function MovieCard({movie, href}: MovieCardProps){
    const ano=anoLancFilme(movie);
    // const poster=obterURLPoster(movie.poster_path);
    return(
        <Link 
            href={href}
            className={styles.linkCard}
        >{movie.poster_path ? (
            <Image 
                className={styles.poster}
                src={`${IMAGEM_URL}/w342${movie.poster_path}`}
                alt={`Poster de ${movie.title}`}
                width={342}
                height={513}
            />
        ) : (
            <div className={styles.posterFallback}>sem poster</div>
        )}
        <span className={styles.titulo}>{movie.title}</span>
        <span className={styles.ano}>{ano}</span>
        </Link>
    )
}

                // src={`${IMAGEM_URL}/w342${movie.poster_path}`}