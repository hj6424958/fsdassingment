# Assignment 2: Library Management System

## Aim
To understand the integration of **Frontend** with **Backend** and implement complete **CRUD** operations using HTTP methods (`GET`, `POST`, `PUT`, `DELETE`) through a web interface rather than directly through Postman.

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`fetch` API)
- **Backend:** Node.js, Express.js
- **Storage:** Persistent JSON file (`data/books.json`)

## API Endpoints

| HTTP Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/books` | Display all books (supports `?search=`, `?category=`, `?status=`) |
| `GET` | `/api/books/:id` | Retrieve a single book by ID |
| `POST` | `/api/books` | Add a new book |
| `PUT` | `/api/books/:id` | Update existing book details |
| `DELETE` | `/api/books/:id` | Delete a book |

## Project Structure

```text
assignment-2/
├── data/
│   └── books.json      # Pre-seeded persistent book catalog
├── public/
│   ├── index.html      # Web interface structure & modals
│   ├── styles.css      # Editorial library theme & responsive styles
│   └── app.js          # Fetch API integration, CRUD handlers & live HTTP log
├── package.json
├── server.js           # Express.js REST API & static file server
└── README.md
```

## How to Run Locally

```bash
cd assignment-2
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
