import { pesquisaCatalogo } from "@/app/lib/services/api";

import { MediaCard } from "@/components/mediacard/MediaCard";
import { SearchBar } from "@/components/searchbar/SearchBar";

import {Card} from "@/components/card/Card"

import styles from "./page.module.css";

type Props = {
  searchParams: Promise<{
    query?: string;
  }>;
};

export default async function PesquisaPage({
  searchParams,
}: Props) {
  const { query } = await searchParams;

  const termo = query?.trim() ?? "";

  if (!termo) {
    return (
      <main className={styles.container}>
        <h1>Pesquisar</h1>
        <SearchBar />
        <p>Digite o nome de um filme ou série.</p>
      </main>
    );
  }

  const resultado = await pesquisaCatalogo(termo);

  const hasResults =
    resultado.filmes.length > 0 ||
    resultado.series.length > 0;

  return (
    <main className={styles.container}>
      <h1>Resultados da pesquisa</h1>

      <SearchBar defaultValue={termo} />

      <p className={styles.query}>
        Resultados para: <strong>{termo}</strong>
      </p>

      {!hasResults && (
        <p>Nenhum filme ou série encontrado.</p>
      )}

      {resultado.filmes.length > 0 && (
        <section>
          <h2>Filmes</h2>

          <div className={styles.grid}>
            {resultado.filmes.map((filme) => (
              <Card
                key={filme.id}
                item={filme}
                tipo="movie"
              />
            ))}
          </div>
        </section>
      )}

      {resultado.series.length > 0 && (
        <section>
          <h2>Séries</h2>

          <div className={styles.grid}>
            {resultado.series.map((serie) => (
              <Card
                key={serie.id}
                item={serie}
                tipo="tv"
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}