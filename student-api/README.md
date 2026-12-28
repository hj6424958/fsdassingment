# Student REST API

A simple REST API built using Node.js, Express.js, MongoDB and Mongoose.

## Features
- Add a student
- Retrieve all students
- Update a student by ID
- Delete a student by ID

## Technologies
- Node.js
- Express.js
- MongoDB
- Mongoose

## Requirements
- Node.js and npm
- MongoDB Community Server running locally

## Installation
1. Clone this repository:
   ```bash
   git clone https://github.com/hj6424958/fsdassingment.git
   ```
2. Open the project folder:
   ```bash
   cd student-api
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the application:
   ```bash
   npm run dev
   ```

The API runs at `http://localhost:3000`.

## API Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/students` | Add a student |
| `GET` | `/students` | Get all students |
| `PUT` | `/students/:id` | Update a student |
| `DELETE` | `/students/:id` | Delete a student |

## Sample POST Body
```json
{
  "name": "Ananya Sharma",
  "age": 21,
  "course": "B.Tech CSE",
  "email": "ananya@example.com"
}
```

## Sample PUT Body
Replace `STUDENT_ID` with the actual MongoDB `_id` returned by `POST` or `GET`:
```json
{
  "age": 22,
  "course": "MERN Full Stack"
}
```

## Database
The application uses the local MongoDB database `studentDB`.
Default connection string:
`mongodb://127.0.0.1:27017/studentDB`

You can override the connection string or port via environment variables (`MONGODB_URI` and `PORT`). Do not commit `.env` files, database passwords, or production credentials to GitHub.

## Project Structure
```text
student-api/
├── models/
│   └── Student.js
├── .gitignore
├── README.md
├── package.json
├── package-lock.json
└── server.js
```

## Author
harshwebd
