# Projeto de desenvolvimento Web #04: App 'FilmsBR' de gestão pessoal de biblioteca de filmes e séries


> 1. Leia com atenção as instruções abaixo para editar este README em formato Markdown.
> 2. Substitua todos os trechos de texto iniciados com "Substitua" por informações do seu projeto, conforme solicitado em cada trecho.
> 3. Substitua a imagem animada por um GIF/WEBP mostrando o resultado do seu projeto (o arquivo pode ser armazenado no repositório ou em URL externa). 
> 4. Remova todas as instruções de entrega.
> 5. Renomeie esta arquivo para README.md e entregue-o dentro da pasta raiz do seu repositório de entrega. 
> 6. Double-check: Certifique-se de que seu README.md não contenha instruções de entrega e seja visualizado corretamente ao abrir seu repositório!
> Opcional: você pode alterar a formatação deste README, mas mantenha todas as informações solicitadas.

![Animacao](animacao/animacao.gif)

Aplicação web para pesquisar filmes e manter uma biblioteca pessoal. Com uma conta, a pessoa pode marcar filmes como favoritos ou assistidos e registrar uma avaliação. As informações de catálogo vêm da API do The Movie Database (TMDB).


## Acesso

Aplicação publicada: [[project3-2026b-gabriel-s-franca-mig.vercel.app/](https://project3-2026b-gabriel-s-franca-mig.vercel.app/)]


## Desenvolvedor

- **Gabriel da Silva França** — estudante da disciplina de Desenvolvimento de Software para a Web.


## Proposta

Desenvolver uma aplicação web com cadastro e autenticação de usuários, integrando frontend, backend e persistência de dados. O projeto aplica essa proposta a um catálogo de filmes: visitantes podem pesquisar títulos e consultar detalhes; usuários autenticados podem manter estados pessoais dos filmes em uma biblioteca.


## Desenvolvimento

### Processo

Substitua este texto (toda a seção) por uma descrição do processo de desenvolvimento **em primeira pessoa, sem ajuda de IA**.

Para trabalhos em dupla, explicar primeiramente como a dupla se organizou para realizar o trabalho: se houve ou não uma divisão, quem fez o quê, etc.

Cada pessoa deve explicar e justificar suas escolhas, destacando o que já sabia ou não, como lidou com dúvidas ou dificuldades específicas, que adaptações foram necessárias, etc. Evitar comentários genéricos como "pedi ajuda para IA e resolvi", dando preferência para expor detalhes específicos de um problema e sua solução.


Houve foco primeir

### Trechos de código

Substitua este texto por uma indicação de pelo menos 3 trechos de código que você(s) queira(m) destacar para a turma (por exemplo, para explicar algo que aprendeu, para alertar sobre alguma dificuldade de compreensão, para mostrar uma curiosidade, etc).


## Tecnologias

### Linguagens e afins

Substitua este texto por uma lista detalhada de tecnologias utilizadas:
- ...
- ...
- 


### Ambiente de desenvolvimento

Substitua este trecho por uma lista detalhada dos ambientes/ferramentas de desenvolvimento usados (por exemplo, VS Code + alguma extensão, agentes de IA, etc.)
- ...
- ...

## Referências e créditos

Substitua este trecho por uma lista bem detalhada de todo material consultado para ajudar no projeto, por exemplo:  URLs de vídeos ou outro material consultado, créditos para colegas que colaboraram, geradores de código, etc.
- ...
- ...




---
Projeto entregue para a disciplina de [Desenvolvimento de Software para a Web](http://github.com/andreainfufsm/elc1090-2026b) em 2026b





1. Gerar e executar as migrations
Agora vamos transformar o schema TypeScript em alterações SQL reais no Neon.

O que é uma migration?

É um arquivo que descreve uma alteração na estrutura do banco de dados.

Por exemplo, a primeira migration criará as tabelas. Uma migration futura poderá adicionar uma coluna ou alterar um relacionamento.

O fluxo recomendado pelo Drizzle para a abordagem code-first é:
1. Definir as tabelas em TypeScript.
2. Gerar os arquivos SQL.
3. Revisar as alterações.
4. Aplicar as migrations ao banco.
O Drizzle Kit compara o schema atual com o histórico de migrations para gerar os arquivos SQL correspondentes.



Implemente o que é necessário para a visualização de um título (filme ou série de tv). O fluxo é pesquisar pelo título, clicar no card do título e ver a tela de detalhes do título. Implemente onde estará a rota (ex.: api/movies/:id), a page.tsx etc.