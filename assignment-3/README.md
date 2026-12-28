# Assignment 3: Static File & Custom Header Server in Node.js

## Objective
Build a Node.js HTTP server using the built-in `http.createServer()` method that serves **plain text**, **HTML**, and **JSON** responses with proper HTTP status codes and custom headers — with **zero external dependencies**.

## Implemented Routes

| Method | Route | Operation | Status | Content-Type | Cache-Control |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | Plain text greeting | `200` | `text/plain; charset=utf-8` | `public, max-age=60` |
| `GET` | `/about` | Static HTML page (`public/about.html`) with custom headers | `200` | `text/html; charset=utf-8` | `public, max-age=300` |
| `GET` | `/info` | Server & request metadata in JSON | `200` | `application/json; charset=utf-8` | `no-store` |
| `ANY` | `/*` | Not Found error message | `404` | `application/json; charset=utf-8` | `no-store` |

### Custom Headers Included
- `X-Powered-By: Node.js-HTTP`
- `X-Server-Name: StaticHeaderServer/1.0`
- `X-Response-Type: PlainText | HTML | JSON`
- `X-Content-Type-Options: nosniff`
- `X-Request-Id: <uuid>`
- `X-Custom-Header` (route-specific value on `/`, `/about`, `/info`)
- `X-Error-Reason: Route Not Found` (on `404` responses)

## Project Structure

```text
assignment-3/
├── public/
│   └── about.html    # Static HTML page served on GET /about
├── package.json
├── server.js         # Built-in http.createServer() implementation
└── README.md
```

## How to Run Locally

```bash
cd assignment-3
npm start
```

Open:
- [http://localhost:3000/](http://localhost:3000/) — Plain text greeting
- [http://localhost:3000/about](http://localhost:3000/about) — Static HTML page
- [http://localhost:3000/info](http://localhost:3000/info) — JSON server & request metadata
- [http://localhost:3000/not-found](http://localhost:3000/not-found) — `404 Not Found` JSON response
