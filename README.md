# Books API

Timur Naumov · SE-2537 · Student ID last digit 1 · Variant 1 (Books)

## Run

Use Node.js LTS 22 or newer with npm. From the project directory run

```sh
npm install
npm start
```

For automatic restarts during development, stop the server with Ctrl+C and run `npm run dev`. The default port is 3000. Set PORT to override it.

## Requests

Run the commands in a second terminal. Copy the id from the POST response into `BOOK_ID` before using the individual routes.

```sh
BASE=http://localhost:3000
BOOK_ID='paste-created-id-here'
```

| Endpoint | Example |
| --- | --- |
| GET / | `curl -i "$BASE/"` |
| GET /api/books | `curl -i "$BASE/api/books"` |
| POST /api/books | `curl -i -X POST "$BASE/api/books" -H 'Content-Type: application/json' -d '{"title":"Foundation","author":"Isaac Asimov","year":1951,"isRead":false}'` |
| GET /api/books/:id | `curl -i "$BASE/api/books/$BOOK_ID"` |
| PUT /api/books/:id | `curl -i -X PUT "$BASE/api/books/$BOOK_ID" -H 'Content-Type: application/json' -d '{"title":"I, Robot","author":"Isaac Asimov"}'` |
| PATCH /api/books/:id | `curl -i -X PATCH "$BASE/api/books/$BOOK_ID" -H 'Content-Type: application/json' -d '{"isRead":true}'` |
| DELETE /api/books/:id | `curl -i -X DELETE "$BASE/api/books/$BOOK_ID"` |

Filter by exact author name, ignoring case, with `curl -i "$BASE/api/books?author=george%20orwell"`.

POST and PUT require non-empty title and author strings. Optional year must be an integer from 1450 through the current year. Optional isRead must be a boolean. PUT drops omitted optional fields. PATCH preserves them. The server manages id, createdAt and updatedAt. Books persist in data/books.json.

## Postman

Import `postman/assignment1.postman_collection.json` and run requests in order. Create book saves the returned ID as bookId for the next four requests. Delete book removes that temporary record. The four error examples expect 400, 400, 404 and 405. The final filter returns two books from the sample data.

## AI usage

I used OpenAI Codex to explain the assignment, generate the Node.js implementation, prepare sample data and the Postman collection, and write the documentation.
