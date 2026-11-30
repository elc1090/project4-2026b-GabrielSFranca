import { Card } from "@/components/card/Card";
import { pesquisaCatalogo } from "../../app/lib/services/api";
import styles from "./page.module.css"
import { Suspense } from "react";

type Props = {
  searchParams: Promise<{
    query?: string;
  }>;
};
async function ResultadosPesquisa({searchParams}: Props){
    const {query} =await searchParams
    const termo=query?.trim() ?? ''

    if(!termo){
        return (
            <p className={styles.message}>
                Digite um filme ou série na barra de pesquisa acima.
            </p>
        )
    }

    const resultado=await pesquisaCatalogo(termo)

    const temResultados=resultado.filmes.length > 0 || resultado.series.length > 0

    return (
        <section>
            <h2>Resultados para &ldquo;{termo}&rdquo;</h2>

            {!temResultados && (
                <p className={styles.message}> nada encontrado</p>
            )}

            {resultado.filmes.length>0 && (
                <section className={styles.category}>
                    <h1>FILMES</h1>
                    <div className={styles.grid}>
                        {resultado.filmes.map((filme) => (
                            <Card 
                                key={filme.id} 
                                item={filme} tipo="movie" />
                        ))}
                    </div>
                </section>
            )}
            {resultado.series.length > 0 && (
                <section className={styles.category}>
                    <h3>Séries</h3>
                    <div className={styles.grid}>
                        {resultado.series.map((serie) => (
                            <Card 
                                key={serie.id} 
                                item={serie} 
                                tipo="tv" />
                        ))}
                    </div>
                </section>
            )}
        </section>
    )
}


function ResultadosFallback(){
    return(
        <p className={styles.message} role="status" aria-live="polite">Pesquisando no catalogo...</p>
    )
}

export default function PesquisaPage({searchParams}: Props){
    return(
        <div className={styles.container}>
            <Suspense fallback={<ResultadosFallback />}>
                <ResultadosPesquisa searchParams={searchParams} />
            </Suspense>
        </div>
    )
}