import { Suspense } from "react";

import { pesquisaCatalogo } from "@/app/lib/services/api";
import { Card } from "@/components/card/Card";

import styles from "./page.module.css";

type Props = {
  searchParams: Promise<{
    query?: string;
  }>;
};

async function ResultadosPesquisa({ searchParams }: Props) {
  const { query } = await searchParams;
  const termo = query?.trim() ?? "";

  if (!termo) {
    return (
      <p className={styles.message}>
        Digite um filme ou série na barra de pesquisa acima.
      </p>
    );
  }

  const resultado = await pesquisaCatalogo(termo);
  const temResultados =
    resultado.filmes.length > 0 || resultado.series.length > 0;

  return (
    <section className={styles.results} aria-live="polite">
      <h2>Resultados para &ldquo;{termo}&rdquo;</h2>

      {!temResultados && (
        <p className={styles.message}>Nenhum filme ou série encontrado.</p>
      )}

      {resultado.filmes.length > 0 && (
        <section className={styles.category}>
          <h3>Filmes</h3>
          <div className={styles.grid}>
            {resultado.filmes.map((filme) => (
              <Card key={filme.id} item={filme} tipo="movie" />
            ))}
          </div>
        </section>
      )}

      {resultado.series.length > 0 && (
        <section className={styles.category}>
          <h3>Séries</h3>
          <div className={styles.grid}>
            {resultado.series.map((serie) => (
              <Card key={serie.id} item={serie} tipo="tv" />
            ))}
          </div>
        </section>
      )}
    </section>
  );
}

function ResultadosFallback() {
  return (
    <p className={styles.message} role="status" aria-live="polite">
      Pesquisando no catálogo...
    </p>
  );
}

export default function PesquisaPage({ searchParams }: Props) {
  return (
    <main className={styles.container}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>PESQUISA NO CATÁLOGO</p>
        <h1>Encontre filmes e séries</h1>
        <p>Resultados retornados do catálogo via TMDB.</p>
      </header>

      <Suspense fallback={<ResultadosFallback />}>
        <ResultadosPesquisa searchParams={searchParams} />
      </Suspense>
    </main>
  );
}