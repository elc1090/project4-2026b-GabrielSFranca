# 🎬 Projeto de desenvolvimento Web #04 | FilmsBR — Catálogo e biblioteca pessoal de filmes e séries

![Animacao](public/animacao-tela.gif)

> Descubra filmes e séries, consulte informações detalhadas e organize suas preferências em uma aplicação web full-stack integrada à API do [The Movie Database (TMDB)](https://www.themoviedb.org/).

O **FilmsBR** é um projeto desenvolvido para praticar a construção de uma aplicação web completa, reunindo interface, lógica de servidor, autenticação e persistência de dados. A aplicação permite pesquisar títulos e consultar informações de filmes e séries. A autenticação com Google e a estrutura de dados para interações pessoais também fazem parte do projeto.

## 🔗 Acesso

- **Aplicação publicada:** [abrir FilmsBR](https://project3-2026b-gabriel-s-franca-mig.vercel.app/)


## 👤 Desenvolvedor

**Gabriel França** — Graduando em Sistemas de Informação na Universidade Federal de Santa Maria.


## 🎯 Proposta e objetivos

O objetivo é desenvolver uma aplicação full-stack para explorar um catálogo de filmes e séries e, com autenticação, permitir que cada pessoa organize sua própria biblioteca.

A proposta reúne os seguintes objetivos técnicos:

- Integrar uma API externa para obter dados atualizados de filmes e séries.
- Construir uma interface de pesquisa e páginas de detalhes reutilizáveis.
- Implementar autenticação de usuários por meio de uma conta Google.
- Modelar a persistência de dados relacionando usuários, títulos e interações pessoais.
- Aplicar uma arquitetura que mantenha separadas a apresentação, a comunicação com serviços externos e o acesso ao banco de dados.


## 🧭 Desenvolvimento

### Processo

#### 1. Continuidade da ideia dos projetos anteriores

Tenho trabalhado com o mesmo tema desde o Projeto 2: uma aplicação para pesquisar filmes e organizar uma biblioteca pessoal. A continuidade me permitiu evoluir a proposta em vez de começar um domínio completamente novo a cada entrega. Ao longo dos projetos, o escopo passou de uma aplicação mais simples de consulta para uma solução full-stack, com autenticação e persistência de informações por usuário.

#### 2. Experiência com o banco de dados no Projeto 2

No Projeto 2, escolhi MongoDB com Mongoose ODM (*Object Document Mapper*), ferramenta que facilita o mapeamento entre documentos do MongoDB e objetos utilizados pela aplicação. Apesar de ter tentado conectar ao banco tanto em uma instalação local quanto por meio de um servidor, não consegui resolver um problema de conexão que impedia a continuidade do desenvolvimento.

Consultei modelos de linguagem, incluindo ChatGPT e Gemini, mas as respostas insistiam em alternativas semelhantes e não identificavam a causa do erro. Na época, considerei a possibilidade de existir algum bloqueio de rede na Universidade, embora não tenha conseguido confirmar essa hipótese. Essa experiência mostrou que escolher uma tecnologia conhecida ou popular não elimina a necessidade de compreender a infraestrutura e diagnosticar a comunicação entre aplicação e banco.

#### 3. Reaproveitamento do trabalho no Projeto 3

No Projeto 3, Miguel Miron já havia desenvolvido uma API REST com Python e FastAPI, incluindo funcionalidades de login e autenticação. Minha responsabilidade nessa etapa foi consumir os dados da API e construir o front-end, utilizando tecnologias com as quais eu já tinha mais familiaridade.

Essa separação entre front-end e back-end ajudou a compreender melhor a comunicação por HTTP e o papel de uma API como intermediária entre a interface e a lógica de negócio. Também serviu de referência para decidir como organizar o projeto seguinte.

#### 4. Mudança de arquitetura no Projeto 4

No início do Projeto 4, concentrei-me na escolha das tecnologias que seriam utilizadas. Em uma etapa posterior, decidi concentrar tanto o front-end quanto o back-end no Next.js. Em vez de manter uma aplicação de interface separada de uma API desenvolvida em outra linguagem, passei a utilizar um único projeto para renderizar as páginas, executar operações no servidor e disponibilizar rotas de API quando necessário.

Essa mudança reduziu a quantidade de aplicações e ambientes que eu precisava manter. Por outro lado, exigiu estudar particularidades do Next.js, especialmente o App Router, a diferença entre Server Components e Client Components, o uso de recursos exclusivos do servidor e a forma de organizar consultas e mutações de dados.

#### 5. Escolha do PostgreSQL, Neon e Drizzle ORM

Mantive a escolha do PostgreSQL como banco de dados. Como alternativa ao Mongoose utilizado anteriormente, procurei um ORM compatível com bancos relacionais e escolhi o Drizzle ORM, após comparar opções e considerar sugestões de ferramentas de apoio.

O Drizzle trabalha de forma bastante próxima ao SQL (*Structured Query Language*). Em vez de esconder grande parte das consultas atrás de métodos de alto nível, permite declarar tabelas e construir operações de forma explícita, mantendo tipagem no TypeScript. Essa característica foi vantajosa para entender melhor os relacionamentos, as condições e os efeitos das operações no banco. Ao mesmo tempo, exigiu maior familiaridade com conceitos de SQL, chaves estrangeiras, índices, restrições e transações.

Utilizei o Neon como serviço de PostgreSQL hospedado. A combinação com o pacote `@neondatabase/serverless` permite que a aplicação se conecte ao banco usando a infraestrutura disponibilizada pelo Neon, sem precisar manter uma instância local do PostgreSQL para o ambiente publicado.

#### 6. Autenticação e integração com serviços externos

Para a autenticação, optei pelo Better Auth com login social do Google. Essa escolha evita implementar diretamente o fluxo de autenticação com senha e permite que a aplicação utilize sessões e contas vinculadas ao provedor. A integração é feita no servidor, com o adaptador do Drizzle para persistir os dados de autenticação no PostgreSQL.

A integração com a TMDB também foi organizada para ocorrer no servidor. O token de acesso é lido de uma variável de ambiente e não precisa ser enviado ao navegador. Essa decisão reduz a exposição de credenciais e concentra em um único módulo a construção das requisições, o tratamento de erros e a configuração do idioma e do cache.

#### 7. Uso de ferramentas de apoio e aprendizado

Utilizei ChatGPT, Gemini e ferramentas de assistência integradas ao ambiente de desenvolvimento para comparar tecnologias, consultar documentação, esclarecer conceitos e investigar problemas específicos. O apoio foi especialmente útil durante a definição da persistência e a compreensão das particularidades do Drizzle e do Next.js.


### 💡 Trechos de código para destacar

Os trechos abaixo representam decisões importantes da implementação e podem ser utilizados para explicar a arquitetura durante a apresentação.

#### 1. Comunicação centralizada com a TMDB

**Arquivo:** [`src/app/lib/services/api.ts`](https://github.com/elc1090/project4-2026b-GabrielSFranca/blob/main/src/app/lib/services/api.ts)

A função genérica `requisicaoTMDB<T>()` centraliza as chamadas HTTP à TMDB. Ela recebe o endpoint e os parâmetros, adiciona o idioma padrão, inclui o token no cabeçalho de autorização e configura o cache de cinco minutos. O tipo genérico permite reutilizar a função com diferentes formatos de resposta.

```ts
async function requisicaoTMDB<T>(
  endpoint: string,
  parametros: Record<string, string | number | boolean> = {}
): Promise<T> {
  const token = obterTokenAcessoAPI();
  const url = new URL(`${BASE_URL}${endpoint}`);

  url.searchParams.set("language", IDIOMA_PADRAO);

  for (const [chave, valor] of Object.entries(parametros)) {
    url.searchParams.set(chave, String(valor));
  }

  const resposta = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    next: { revalidate: CACHE_REVALIDATE },
  });

  if (!resposta.ok) {
    throw new TmdbApiError(resposta.status, resposta.statusText);
  }

  return resposta.json() as Promise<T>;
}
```

**O que vale destacar:** reutilização de código, tipagem genérica, proteção do token no servidor, tratamento de erros HTTP e cache das requisições.

#### 2. Configuração da autenticação com Better Auth

**Arquivo:** [`src/app/lib/auth.ts`](https://github.com/elc1090/project4-2026b-GabrielSFranca/blob/main/src/app/lib/auth.ts)

A configuração conecta o Better Auth ao banco por meio do adaptador do Drizzle e registra o Google como provedor de autenticação social. O modelo de usuário utilizado é a tabela `usuario`, definida no schema de autenticação.

```ts
export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL!,
  secret: process.env.BETTER_AUTH_SECRET!,

  database: drizzleAdapter(db, {
    provider: "pg",
    schema: authSchema,
  }),

  user: {
    modelName: "usuario",
  },

  advanced: {
    database: {
      generateId: "uuid",
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
});
```

**O que vale destacar:** integração entre autenticação e persistência, uso de variáveis de ambiente para segredos e separação entre a configuração do servidor e o cliente de autenticação.

#### 3. Inserção ou atualização de uma avaliação

**Arquivo:** [`src/app/lib/data-access/userReviews.ts`](https://github.com/elc1090/project4-2026b-GabrielSFranca/blob/main/src/app/lib/data-access/userReviews.ts)

A função `saveReview()` utiliza `onConflictDoUpdate()` para garantir que a combinação entre usuário e título seja única. Se a pessoa já tiver uma avaliação para aquela mídia, os campos da avaliação são atualizados em vez de criar um registro duplicado.

```ts
const result = await db
  .insert(userReview)
  .values({
    idUsuario: userId,
    mediaId,
    fav: false,
    assistido: false,
    ...review,
  })
  .onConflictDoUpdate({
    target: [userReview.idUsuario, userReview.mediaId],
    set: {
      ...review,
      updatedAt: new Date(),
    },
  })
  .returning();
```

**O que vale destacar:** restrição de unicidade composta, operação de *upsert* (inserir ou atualizar) e preservação dos estados de favorito e assistido quando uma avaliação é alterada.

#### 4. Restrições e integridade dos dados

**Arquivo:** [`src/database/schema.ts`](https://github.com/elc1090/project4-2026b-GabrielSFranca/blob/main/src/database/schema.ts)

O schema define restrições diretamente no PostgreSQL, como a unicidade da avaliação por usuário e mídia, a faixa permitida para a nota e a necessidade de que cada registro de interação represente pelo menos uma ação válida.

**O que vale destacar:** parte das regras de negócio é protegida pelo próprio banco de dados. Isso evita depender exclusivamente das validações da interface ou do código que chama as funções de persistência.


## 🏗️ Visão técnica da aplicação

### Arquitetura geral

O projeto utiliza o **Next.js como aplicação full-stack**. Isso significa que a mesma base de código contém as páginas exibidas no navegador e a lógica executada no servidor. A interface não precisa acessar diretamente o banco de dados nem conhecer as credenciais da TMDB.

```mermaid
flowchart TD
    U[Pessoa usuária] --> B[Navegador / React]
    B --> N[Next.js App Router]
    N --> S[Serviços no servidor]
    S --> T[API da TMDB]
    S --> D[Camada de acesso a dados]
    D --> DB[(Neon PostgreSQL)]
    B --> A[Cliente Better Auth]
    A --> AR[Rotas de autenticação Next.js]
    AR --> BA[Better Auth]
    BA --> DB
```

O fluxo principal de consulta é:

1. A pessoa informa o nome de um filme ou série na pesquisa.
2. A página `/pesquisa` lê o parâmetro `query` da URL.
3. O serviço `pesquisaCatalogo()` consulta o endpoint `/search/multi` da TMDB.
4. Os resultados são separados em filmes (`movie`) e séries (`tv`).
5. Cada resultado é apresentado por um componente de card.
6. Ao selecionar um card, a aplicação abre a rota de detalhes correspondente e consulta os dados completos na TMDB.

### Organização do código

| Diretório/arquivo | Responsabilidade |
|---|---|
| `src/app/` | Rotas e páginas do App Router. |
| `src/app/pesquisa/` | Pesquisa de filmes e séries. |
| `src/app/filmes/[id]/` | Página dinâmica de detalhes de um filme. |
| `src/app/series/[id]/` | Página dinâmica de detalhes de uma série. |
| `src/app/api/auth/[...all]/` | Encaminhamento das requisições para o Better Auth. |
| `src/app/lib/services/api.ts` | Comunicação com a API da TMDB. |
| `src/app/lib/services/tmdb.ts` | Transformação dos dados externos em objetos utilizados pela interface. |
| `src/app/lib/data-access/` | Consultas e operações de persistência no banco. |
| `src/components/` | Componentes reutilizáveis da interface. |
| `src/database/` | Conexão, schemas e relacionamentos do Drizzle. |
| `drizzle/` | Histórico de migrations do banco de dados. |

### Interface: Next.js, React e TypeScript

O front-end utiliza **React 19** para compor a interface por meio de componentes reutilizáveis e **TypeScript** para descrever os formatos dos dados e identificar inconsistências durante o desenvolvimento.

O **Next.js 16** utiliza o App Router, no qual a estrutura de diretórios representa as rotas da aplicação. Por exemplo, `src/app/filmes/[id]/page.tsx` atende URLs com identificador variável, como `/filmes/157336`. O mesmo padrão é utilizado para séries.

As páginas de consulta aproveitam componentes executados no servidor sempre que a interatividade no navegador não é necessária. Componentes que controlam estado visual e eventos do usuário podem ser definidos como Client Components. Essa separação evita transformar toda a aplicação em código executado no navegador.

O estilo é implementado com **CSS Modules**, que permitem associar classes a componentes sem espalhar regras específicas pelo restante da aplicação. As variáveis globais em `src/app/globals.css` centralizam cores, espaçamentos, tipografia e outros valores visuais.

### Integração com a API da TMDB

A TMDB é a fonte externa dos dados de catálogo. O serviço em `src/app/lib/services/api.ts` utiliza a API v3 e define `pt-BR` como idioma padrão.

| Operação | Endpoint utilizado |
|---|---|
| Pesquisa combinada de filmes e séries | `GET /search/multi` |
| Detalhes de um filme | `GET /movie/{id}` |
| Detalhes de uma série | `GET /tv/{id}` |

Nas consultas de detalhes, a aplicação solicita informações adicionais de vídeos, imagens e créditos por meio do parâmetro `append_to_response`. Os dados brutos da TMDB são convertidos em estruturas específicas para a interface, como `FilmeDetalhesView` e `SerieDetalhesView`.

O token de acesso é obtido de `TMDB_ACCESS_TOKEN` no servidor. As requisições também usam `next.revalidate` com intervalo de 300 segundos, permitindo reutilizar respostas em cache por cinco minutos. As imagens são carregadas do domínio `image.tmdb.org`, permitido na configuração do Next Image.

### Autenticação: Better Auth e Google

A autenticação é feita pelo **Better Auth**, configurado em `src/app/lib/auth.ts`. O login utiliza OAuth com Google: a pessoa inicia o acesso pelo botão do cabeçalho, é encaminhada ao provedor e retorna à aplicação após a autorização.

O endpoint `src/app/api/auth/[...all]/route.ts` conecta os métodos HTTP do Next.js aos handlers do Better Auth. No navegador, `src/app/lib/auth-client.ts` fornece o cliente utilizado pelo cabeçalho para consultar a sessão, iniciar o login e encerrar a sessão.

O adaptador `@better-auth/drizzle-adapter` persiste os dados de autenticação no PostgreSQL. As tabelas `usuario`, `session`, `account` e `verification` são definidas em `src/database/authSchema.ts`.

**Por que login com Google?** Para o escopo atual, o login social reduz a necessidade de implementar e manter manualmente cadastro por senha, recuperação de senha e armazenamento de credenciais. O Better Auth passa a administrar o fluxo de autenticação e a aplicação utiliza a sessão para identificar o usuário nas operações protegidas.

### Banco de dados: Neon, PostgreSQL e Drizzle ORM

O **PostgreSQL** foi escolhido por ser um banco relacional, adequado ao domínio do projeto: uma pessoa pode interagir com muitas mídias, e cada mídia pode receber interações de várias pessoas. O uso de chaves estrangeiras e restrições permite representar essas relações e proteger a integridade dos dados.

O **Neon** fornece a instância PostgreSQL hospedada. A conexão é configurada em `src/database/index.ts` usando `@neondatabase/serverless`, `Pool` e o driver `drizzle-orm/neon-serverless`.

O **Drizzle ORM** é responsável por representar as tabelas em TypeScript e construir as consultas ao banco. A configuração do Drizzle Kit está em `drizzle.config.ts`; os arquivos SQL gerados e aplicados são mantidos no diretório `drizzle/`.

#### Modelo de dados

| Tabela | Finalidade |
|---|---|
| `usuario` | Dados básicos da conta do usuário, compartilhada com a autenticação. |
| `session` | Sessões de autenticação. |
| `account` | Contas vinculadas a provedores, como Google. |
| `verification` | Dados auxiliares de verificação da autenticação. |
| `media` | Catálogo global de mídias, identificado pelo ID da TMDB e pelo tipo (`movie` ou `tv`). |
| `user_review` | Relação entre usuário e mídia; registra favorito, assistido e avaliação pessoal. |
| `playlists` | Playlists pertencentes a um usuário. |
| `playlist_items` | Associação entre playlists e mídias. |

A tabela `media` não duplica o mesmo título para cada pessoa. Ela mantém um registro global identificado pelo par `tmdb_id` e `media_type`. As informações pessoais ficam em `user_review`, que relaciona `usuario` e `media` por chaves estrangeiras.

A restrição única em `(id_usuario, media_id)` garante que cada usuário tenha apenas um registro de interação por mídia. A avaliação utiliza nota inteira de 1 a 10 e campos para título e conteúdo da resenha. As restrições `CHECK` ajudam a impedir notas fora da faixa e registros inconsistentes. A camada de acesso a dados também utiliza transações quando a exclusão de uma avaliação ou a remoção de um estado precisa preservar outras interações.

#### Camada de acesso a dados (DAL)

A aplicação mantém as operações de banco em `src/app/lib/data-access/`, separadas das páginas e dos componentes visuais.

- `media.ts`: consulta uma mídia pelo identificador da TMDB e cria ou atualiza o registro global do catálogo.
- `userReviews.ts`: valida, salva, consulta e exclui avaliações. A exclusão preserva o registro quando o mesmo título ainda está marcado como favorito ou assistido.
- `library.ts`: consulta as mídias associadas ao usuário e implementa operações de alteração dos estados de favorito e assistido.

Os arquivos da camada de acesso a dados utilizam `import "server-only"`, indicando que não devem ser importados por componentes executados diretamente no navegador. Essa separação mantém consultas e credenciais no ambiente de servidor.

### Por que essa arquitetura?

| Escolha | Justificativa |
|---|---|
| Next.js full-stack | Reúne páginas, renderização no servidor e rotas de API em um único projeto, reduzindo a necessidade de manter serviços separados. |
| TypeScript | Torna explícitos os formatos de dados, os parâmetros das funções e os tipos retornados pelos serviços. |
| React | Permite dividir a interface em componentes reutilizáveis, como cabeçalho, cards e detalhes. |
| CSS Modules | Mantém o CSS organizado por componente e evita dependência de um framework utilitário de estilos. |
| TMDB | Fornece catálogo, pôsteres, notas agregadas e informações de filmes e séries sem exigir que o projeto mantenha esses dados manualmente. |
| PostgreSQL | Representa de forma consistente as relações entre usuários, mídias, avaliações e playlists. |
| Neon | Disponibiliza PostgreSQL hospedado, reduzindo a necessidade de administrar um servidor de banco próprio. |
| Drizzle ORM | Mantém o schema junto ao TypeScript e possibilita consultas explícitas, próximas ao SQL. |
| Better Auth | Centraliza o fluxo de autenticação e a gestão de sessões, com suporte ao login social do Google. |

## 🧰 Tecnologias e ferramentas

### Linguagens, frameworks e bibliotecas

| Tecnologia | Uso no projeto |
|---|---|
| [TypeScript](https://www.typescriptlang.org/docs/) | Linguagem principal, com tipagem estática. |
| [React 19](https://react.dev/learn) | Construção dos componentes da interface. |
| [Next.js 16.4.6](https://nextjs.org/docs) | Framework full-stack e App Router. |
| CSS Modules | Estilização modular dos componentes. |
| [PostgreSQL](https://www.postgresql.org/docs/) | Banco de dados relacional. |
| [Neon](https://neon.com/docs) | Serviço de PostgreSQL hospedado. |
| [Drizzle ORM 1.0.0-rc.5](https://orm.drizzle.team/docs/overview) | Schema, consultas e persistência. |
| [Drizzle Kit 1.0.0-rc.5](https://orm.drizzle.team/docs/kit-overview) | Geração e execução de migrations. |
| [Better Auth 1.7.27](https://better-auth.com/docs) | Autenticação, sessões e login social. |
| [@neondatabase/serverless](https://neon.com/docs/serverless/serverless-driver) | Conexão com o PostgreSQL do Neon. |
| [TMDB API v3](https://developer.themoviedb.org/docs) | Pesquisa e consulta dos dados de filmes e séries. |

### Ambiente de desenvolvimento

- **Editor:** Microsoft Visual Studio Code.
- **Assistência ao desenvolvimento:** agente integrado ao VS Code, extensão ChatGPT Codex, ChatGPT e Gemini.
- **Runtime JavaScript:** Node.js 22 ou superior.
- **Gerenciador de pacotes:** pnpm 11.17.0, declarado em `package.json`.
- **Versionamento:** Git e GitHub.
- **Banco de dados:** projeto PostgreSQL no Neon.
- **Autenticação:** credenciais OAuth de aplicação web no Google Cloud Console.
- **Execução e testes locais:** terminal integrado do VS Code e navegador web.

## ▶️ Como executar o projeto

### 1. Pré-requisitos

Antes de iniciar, tenha instalado:

- [Node.js 22 ou superior](https://nodejs.org/).
- [pnpm 11.17.0](https://pnpm.io/installation).
- Git.
- Uma conta/projeto no [Neon](https://neon.com/) com um banco PostgreSQL.
- Um token de acesso da [TMDB](https://developer.themoviedb.org/docs).
- Credenciais OAuth do Google para habilitar o login social.

### 2. Clonar o repositório e instalar as dependências

```bash
git clone https://github.com/elc1090/project4-2026b-GabrielSFranca.git
cd project4-2026b-GabrielSFranca
pnpm install
```

### 3. Configurar as variáveis de ambiente

Crie um arquivo chamado `.env.local` na raiz do projeto. Ele deve conter as credenciais necessárias para a conexão com o banco, a TMDB e o Better Auth:

```dotenv
# Conexão com o PostgreSQL do Neon
DATABASE_URL="postgresql://USUARIO:SENHA@HOST/BANCO?sslmode=require"

# Token de leitura da API da TMDB
TMDB_ACCESS_TOKEN="SEU_TOKEN_TMDB"

# URL base da aplicação local
BETTER_AUTH_URL="http://localhost:3000"

# Segredo forte e aleatório usado pelo Better Auth
BETTER_AUTH_SECRET="SEU_SEGREDO_FORTE"

# Credenciais OAuth da aplicação no Google Cloud
GOOGLE_CLIENT_ID="SEU_CLIENT_ID"
GOOGLE_CLIENT_SECRET="SEU_CLIENT_SECRET"
```

Troque os valores demonstrativos pelas credenciais reais. A URL de conexão do Neon pode ser obtida no painel do projeto. O token da TMDB deve ser criado no painel de desenvolvedor da plataforma.

Para o login com Google funcionar localmente, configure no Google Cloud Console o URI de redirecionamento autorizado:

```text
http://localhost:3000/api/auth/callback/google
```

Em produção, cadastre também o endereço HTTPS correspondente ao domínio publicado, terminado em `/api/auth/callback/google`. O valor de `BETTER_AUTH_URL` deve corresponder ao domínio usado naquele ambiente.

> 🔐 **Segurança:** não compartilhe o conteúdo de `.env.local` nem envie esse arquivo ao GitHub. Ele contém segredos e credenciais. O repositório ignora arquivos `.env*` pelo `.gitignore`.

### 4. Verificar a conexão com o banco

Com `DATABASE_URL` configurada, execute:

```bash
pnpm db:check
```

O script executa uma consulta simples (`SELECT 1`) e informa se a conexão com o Neon foi estabelecida.

### 5. Aplicar as migrations

As migrations registradas no diretório `drizzle/` descrevem as alterações necessárias para criar e atualizar a estrutura do banco. Para aplicar as migrations pendentes ao banco configurado, execute:

```bash
pnpm db:migrate
```

Quando o schema TypeScript for alterado no futuro, o fluxo de desenvolvimento é gerar uma nova migration, revisar o SQL produzido e só então aplicá-la:

```bash
pnpm db:generate
pnpm db:migrate
```

### 6. Iniciar a aplicação

```bash
pnpm dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador. A rota inicial direciona para `/pesquisa`, onde é possível pesquisar filmes e séries.

### 7. Outros comandos disponíveis

| Comando | Finalidade |
|---|---|
| `pnpm dev` | Inicia o servidor de desenvolvimento. |
| `pnpm build` | Gera a versão de produção. |
| `pnpm start` | Executa a versão de produção já compilada. |
| `pnpm lint` | Executa o ESLint para analisar o código. |
| `pnpm db:check` | Verifica a conexão com o banco de dados. |
| `pnpm db:generate` | Gera migrations a partir das alterações no schema. |
| `pnpm db:migrate` | Aplica as migrations pendentes. |
| `pnpm db:studio` | Abre o Drizzle Studio para inspecionar os dados. |

Para testar a versão de produção localmente, execute `pnpm build` e, após a conclusão, `pnpm start`.

## 📚 Referências e créditos

### Documentação e serviços

- [The Movie Database — API Documentation](https://developer.themoviedb.org/docs) — endpoints de pesquisa, detalhes, imagens e créditos. Os dados e as imagens de catálogo são fornecidos pela TMDB e estão sujeitos aos termos de uso da plataforma.
- [Next.js Documentation](https://nextjs.org/docs) — App Router, renderização, cache e recursos de servidor. A versão 16 exige Node.js 20.9 ou superior.
- [React Documentation](https://react.dev/learn) — componentes, propriedades e estado da interface.
- [TypeScript Documentation](https://www.typescriptlang.org/docs/) — tipos e configuração da linguagem.
- [Drizzle ORM Documentation](https://orm.drizzle.team/docs/overview) — schemas, consultas e relacionamentos.
- [Drizzle Kit Documentation](https://orm.drizzle.team/docs/kit-overview) — geração e aplicação de migrations.
- [Neon Documentation](https://neon.com/docs) — provisionamento e conexão com PostgreSQL.
- [Better Auth Documentation](https://better-auth.com/docs) — configuração da autenticação e gestão de sessões.
- [Better Auth — Google Provider](https://better-auth.com/docs/authentication/google) — configuração do login social e URI de redirecionamento.
- [Google Cloud Console](https://console.cloud.google.com/) — criação das credenciais OAuth.
- [pnpm 11 — Installation and compatibility](https://github.com/pnpm/pnpm/blob/main/pnpm11/docs/installation.md) — instalação e compatibilidade com Node.js 22 ou superior.
- [Vercel Documentation](https://vercel.com/docs) — referência para publicação de aplicações Next.js.

### Colaboração e ferramentas de apoio

- **OpenAI ChatGPT e ChatGPT Codex:** apoio à pesquisa, compreensão de conceitos, análise de alternativas e investigação de problemas durante o desenvolvimento.
- **Google Gemini e Gemini Notebooks:** apoio complementar à pesquisa e à exploração de soluções.

---

📘 Projeto desenvolvido para a disciplina de [Desenvolvimento de Software para a Web — ELC1090](https://github.com/andreainfufsm/elc1090-2026b), no semestre 2026b.
