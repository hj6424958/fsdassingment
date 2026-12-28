const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { schema } = require('./src/schema');

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    graphiql: true,
    customFormatErrorFn: (err) => {
      const code = err.originalError?.extensions?.code || err.extensions?.code || 'GRAPHQL_ERROR';
      return {
        message: err.message,
        locations: err.locations,
        path: err.path,
        extensions: { code },
      };
    },
  })
);

app.get('/', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Railway Ticket Booking GraphQL API</title>
  <style>
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f5f7fa;
      color: #1f2933;
      padding: 48px 20px;
      line-height: 1.6;
    }
    .card {
      max-width: 760px;
      margin: 0 auto;
      background: #fff;
      border: 1px solid #d9e2ec;
      border-radius: 14px;
      padding: 36px;
      box-shadow: 0 12px 30px rgba(31, 41, 51, 0.06);
    }
    .badge {
      display: inline-block;
      background: #e3f1ff;
      color: #0b5394;
      font-size: 0.78rem;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 999px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    h1 { margin: 12px 0 8px; font-size: 1.9rem; }
    p { color: #52606d; }
    .btn {
      display: inline-block;
      margin: 12px 0 24px;
      padding: 10px 18px;
      border-radius: 8px;
      background: #0b5394;
      color: #fff;
      text-decoration: none;
      font-weight: 600;
    }
    .btn:hover { background: #083d6e; }
    pre {
      background: #f0f4f8;
      border: 1px solid #d9e2ec;
      border-radius: 8px;
      padding: 14px;
      overflow-x: auto;
      font-size: 0.85rem;
    }
    h2 { font-size: 1.05rem; margin-top: 22px; }
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">Assignment 4 · GraphQL API</span>
    <h1>Railway Ticket Booking GraphQL API</h1>
    <p>Multi-relational GraphQL server built with Express and <code>express-graphql</code> featuring nested queries, enums (<code>SLEEPER</code>, <code>AC_3</code>, <code>AC_2</code>), and live seat-availability validation.</p>
    <a class="btn" href="/graphql">Open GraphiQL Explorer →</a>

    <h2>Sample Query: Search Trains</h2>
    <pre>query {
  searchTrains(source: "Mumbai", destination: "New Delhi") {
    id
    trainNumber
    name
    availableSeats
  }
}</pre>

    <h2>Sample Query: Nested Booking by PNR</h2>
    <pre>query {
  bookingByPNR(pnr: "PNR1002451") {
    pnr
    seatClass
    status
    train { name trainNumber availableSeats }
    passenger { name age bookings { pnr status } }
  }
}</pre>

    <h2>Sample Mutation: Book Ticket</h2>
    <pre>mutation {
  bookTicket(input: {
    trainId: "tr-1"
    passengerId: "ps-1"
    seatClass: AC_3
  }) {
    pnr
    status
    seatClass
    train { name availableSeats }
    passenger { name }
  }
}</pre>

    <h2>Sample Mutation: Cancel Ticket</h2>
    <pre>mutation {
  cancelTicket(pnr: "PNR1002451") {
    pnr
    status
    train { name availableSeats }
  }
}</pre>
  </main>
</body>
</html>`);
});

app.listen(PORT, () => {
  console.log(`Railway Ticket Booking GraphQL API running at http://localhost:${PORT}/graphql`);
});
