# Assignment 5: Student Records REST API with MongoDB

A persistent, MVC-structured **Student Record Management REST API** built with **Node.js, Express.js, and MongoDB (Mongoose)**.

## Features
- Full CRUD operations on student records
- Query filtering by minimum age (`GET /students?minAge=20`)
- Strict MongoDB `ObjectId` validation (`400 Bad Request` for invalid IDs, `404 Not Found` for missing records)
- Duplicate email prevention returning `400 Bad Request`
- Updates performed explicitly with MongoDB `$set` and schema validators enabled
- Clean MVC architecture (`config/`, `models/`, `controllers/`, `routes/`)
- Environment-based configuration via `.env` (excluded from Git; template provided in `.env.example`)

## Student Schema

| Field | Type | Rules |
| :--- | :--- | :--- |
| `name` | `String` | Required, trimmed |
| `email` | `String` | Required, unique, lowercase, valid email format |
| `age` | `Number` | Required, `min: 18` |
| `course` | `String` | Required, trimmed |
| `enrollmentDate` | `Date` | Default: `Date.now` |

## API Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| `POST` | `/students` | Add a new student record (`201 Created`) |
| `GET` | `/students` | Get all students (optional query `?minAge=20`) |
| `GET` | `/students/:id` | Fetch a student by ID (`404` if not found) |
| `PUT` | `/students/:id` | Update student age or details using `$set` |
| `DELETE` | `/students/:id` | Delete a student record from the database |

## Project Structure

```text
assignment-5/
├── config/
│   └── db.js                 # MongoDB connection setup
├── controllers/
│   └── studentController.js  # Route handlers, ObjectId & error handling
├── models/
│   └── Student.js            # Mongoose Student schema & model
├── routes/
│   └── studentRoutes.js      # Express router for /students
├── .env.example              # Environment variable template
├── .gitignore                # Excludes node_modules and .env
├── package.json
├── package-lock.json
├── server.js                 # Express app entrypoint
└── README.md
```

## Setup & Run Locally

1. **Install dependencies:**
   ```bash
   cd assignment-5
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and update `MONGODB_URI` with your local `mongod` or MongoDB Atlas connection string:
   ```bash
   cp .env.example .env
   ```
   Default local URI:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/studentRecordsDB
   ```
3. **Start the server:**
   ```bash
   npm start
   ```
   The API runs at `http://localhost:3000`.

## Sample Requests

### Create a Student (`POST /students`)
```json
{
  "name": "Aarav Mehta",
  "email": "aarav.mehta@example.com",
  "age": 20,
  "course": "B.Tech CSE"
}
```

### Filter by Minimum Age (`GET /students?minAge=20`)
```bash
curl "http://localhost:3000/students?minAge=20"
```

### Update a Student (`PUT /students/:id`)
```json
{
  "age": 21,
  "course": "MERN Full Stack"
}
```

### Delete a Student (`DELETE /students/:id`)
```bash
curl -X DELETE http://localhost:3000/students/STUDENT_ID
```

## Security Note
Never commit `.env`, database passwords, or MongoDB Atlas credentials to GitHub. Only `.env.example` is tracked in Git.
