# Tasks API
API REST em Node.js puro para gerenciamento de tarefas, com persistência local em JSON e importação CSV.

## Executar
Requer Node.js 20 ou superior.

```sh
npm install
npm run dev
```
API: http://localhost:3333

## Rotas
| Método | Rota | Descrição |
|---|---|---|
| POST | /tasks | Criar tarefa |
| GET | /tasks | Listar; filtros search, title, description |
| PUT | /tasks/:id | Atualizar título e/ou descrição |
| DELETE | /tasks/:id | Remover |
| PATCH | /tasks/:id/complete | Alternar conclusão |

POST e PUT recebem JSON, por exemplo: `{"title":"Estudar","description":"Revisar Node.js"}`. POST retorna 201; alterações e exclusão retornam 204. Dados inválidos retornam 400; tarefas inexistentes, 404.

## Importação CSV
Com o servidor rodando, abra outro terminal e execute `npm run import`. O arquivo padrão é tasks.csv; para outro arquivo, use `npm run import -- caminho.csv`. O cabeçalho deve ser `title,description`. Cada linha é enviada via POST. Repetir a importação cria novas tarefas.

## Testes
`npm test`

## Estrutura
- src/server.js: servidor HTTP, rotas, validação e persistência.
- src/import.js: leitura CSV em stream e envio de tarefas.
- test/api.test.js: testes de integração.
- db.json: criado automaticamente e ignorado pelo Git.

Projeto educacional, sem autenticação, destinado à execução local.
