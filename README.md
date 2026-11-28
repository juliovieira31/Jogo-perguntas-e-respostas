# Jogo de Perguntas e Respostas — Equipe 11

Projeto acadêmico de API REST com CRUD, banco SQLite e front-end para pesquisar e administrar perguntas.

## Tecnologias
- Node.js 18 ou superior
- Express — criação das rotas HTTP
- SQLite com better-sqlite3 — persistência dos dados
- HTML, CSS e JavaScript — interface web
- Postman — testes e documentação das requisições

## Como executar
1. Instale o Node.js 18+ (https://nodejs.org/).
2. Abra o terminal na pasta do projeto.
3. Instale as dependências:
   ```bash
   npm install
   ```
4. Inicie o servidor:
   ```bash
   npm start
   ```
5. Acesse **http://localhost:3000** no navegador.

O banco `perguntas.db` é criado automaticamente na primeira execução. Os registros continuam salvos mesmo após desligar o servidor.

## Modelo JSON
```json
{
  "id": 1,
  "categoria": "História",
  "pergunta": "Quem descobriu o Brasil?",
  "resposta": "Pedro Álvares Cabral",
  "dificuldade": "fácil"
}
```
O campo `id` é gerado automaticamente pelo banco. Os valores permitidos para `dificuldade` são `fácil`, `intermediário` e `difícil`.

## Endpoints da API
Base URL: `http://localhost:3000`

| Método | Rota | Função |
|---|---|---|
| GET | `/api` | Verifica se a API está funcionando |
| POST | `/api/perguntas` | Cadastra uma pergunta |
| GET | `/api/perguntas` | Lista todas as perguntas |
| GET | `/api/perguntas/:id` | Consulta uma pergunta pelo ID |
| PUT | `/api/perguntas/:id` | Atualiza todos os campos de uma pergunta |
| DELETE | `/api/perguntas/:id` | Exclui uma pergunta |

### Pesquisa e filtros
- `/api/perguntas?busca=Brasil` — pesquisa categoria, pergunta ou resposta.
- `/api/perguntas?categoria=História` — filtra pela categoria.
- `/api/perguntas?dificuldade=difícil` — filtra pela dificuldade.

### Exemplo de cadastro
Envie `POST /api/perguntas` com `Content-Type: application/json` e o corpo:
```json
{
  "categoria": "Ciência",
  "pergunta": "Qual é o planeta conhecido como planeta vermelho?",
  "resposta": "Marte",
  "dificuldade": "fácil"
}
```
Resposta esperada: HTTP `201 Created`, com o objeto criado e seu `id` automático.

## Testar e documentar no Postman
1. Inicie o servidor (`npm start`).
2. Abra o Postman e selecione **Import**.
3. Importe o arquivo `postman/Equipe-11-Perguntas-Respostas.postman_collection.json`.
4. Execute primeiro **Cadastrar pergunta**. Copie o `id` retornado e atualize a variável `id` da coleção.
5. Teste listar, pesquisar, consultar por ID, atualizar e excluir.
6. Para documentar, abra a coleção e use **View documentation** / **Publish** conforme a versão do Postman.

## Códigos HTTP principais
- `200 OK`: consulta, atualização ou exclusão realizada.
- `201 Created`: pergunta cadastrada.
- `400 Bad Request`: campos ausentes ou dificuldade inválida.
- `404 Not Found`: pergunta ou rota não encontrada.

## Organização
- `server.js` — servidor, banco e endpoints da API.
- `public/` — interface web (HTML, CSS e JavaScript).
- `postman/` — coleção de testes para importar no Postman.
- `perguntas.db` — banco SQLite, criado automaticamente ao executar.

## Divisão sugerida para apresentação em dupla
- Integrante 1: explicar o banco de dados, o modelo JSON e as rotas CRUD.
- Integrante 2: demonstrar a interface, a pesquisa e os testes no Postman.
