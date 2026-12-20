# Online Bookstore Management API

Web Technologies (CS 224) - Assignment 02  
Built with Node.js, Express and MongoDB (Mongoose).

## Setup

```bash
npm install
```

Create a `.env` file (see `.env.example`):

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/bookstore
```

For MongoDB Atlas use the connection string from your cluster instead, e.g.
`mongodb+srv://<username>:<password>@<cluster-url>/bookstore?retryWrites=true&w=majority`

## Run

```bash
npm start        # normal
npm run dev      # with nodemon
npm run seed     # optional - inserts 5 sample books
```

The server runs on http://localhost:5000

## Endpoints

| Method | Endpoint         | Description                  |
|--------|------------------|------------------------------|
| GET    | /api/books       | Get all books                |
| GET    | /api/books/:id   | Get a single book            |
| POST   | /api/books       | Add a new book               |
| PUT    | /api/books/:id   | Update a book                |
| DELETE | /api/books/:id   | Delete a book                |

### Query parameters for GET /api/books

| Parameter | Example         | Meaning                                  |
|-----------|-----------------|------------------------------------------|
| author    | ?author=martin  | partial, case-insensitive match          |
| genre     | ?genre=tech     | partial, case-insensitive match          |
| title     | ?title=clean    | partial, case-insensitive match          |
| inStock   | ?inStock=true   | only books in stock / out of stock       |
| page      | ?page=2         | page number (default 1)                  |
| limit     | ?limit=5        | books per page (default 10, max 100)     |

### Example body (POST / PUT)

```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "genre": "Technology",
  "price": 34.5,
  "publishedDate": "2008-08-01",
  "inStock": true
}
```

title, author and price are required.

## Status codes

200 success, 201 created, 400 bad request (validation, invalid id, bad JSON), 404 not found.
Errors are returned as JSON: `{ "success": false, "status": 404, "message": "Book not found" }`

## Testing

Import `docs/Bookstore_API.postman_collection.json` into Postman. Run "Add a new book" first, it saves the new book id for the other requests.

## Deploy on Vercel

1. Push the project to GitHub.
2. Import the repo in Vercel.
3. Add the environment variable `MONGODB_URI` (MongoDB Atlas connection string).
4. Deploy.
