import styles from "./SearchBar.module.css";

type Props = {
  defaultValue?: string;
};

export function SearchBar({ defaultValue = "" }: Props) {
  return (
    <form action="/pesquisa" method="get" className={styles.form}>
      <input
        type="search"
        name="query"
        placeholder="Pesquisar filmes e séries..."
        defaultValue={defaultValue}
        required
        aria-label="Pesquisar filmes e séries"
      />

      <button type="submit">
        Pesquisar
      </button>
    </form>
  );
}