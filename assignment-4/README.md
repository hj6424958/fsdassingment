# Assignment 4: Railway Ticket Booking GraphQL API

## Objective
Build a multi-relational GraphQL API using **Express** and **express-graphql** (with GraphiQL enabled) to manage trains, passengers, and ticket bookings with nested queries, enums, and seat-availability validation.

## Schema Overview

### Enums
- `SeatClass`: `SLEEPER`, `AC_3`, `AC_2`
- `BookingStatus`: `CONFIRMED`, `CANCELLED`

### Object Types
- **`Train`**: `id`, `trainNumber`, `name`, `source`, `destination`, `availableSeats`
- **`Passenger`**: `id`, `name`, `age`, `bookings` *(nested list of tickets)*
- **`Booking`**: `pnr`, `train` *(nested)*, `passenger` *(nested)*, `seatClass`, `status`

### Input Type
- **`BookingInput`**:
  - `trainId: ID!`
  - `passengerId: ID` *(existing passenger)*
  - `passengerName: String` *(optional — create new passenger if `passengerId` is omitted)*
  - `passengerAge: Int` *(optional — required when creating a new passenger)*
  - `seatClass: SeatClass!`

## Operations

| Type | Operation | Description |
| :--- | :--- | :--- |
| `Query` | `searchTrains(source, destination)` | Filter trains by route & check live seats |
| `Query` | `bookingByPNR(pnr)` | Fetch nested ticket, train & passenger info |
| `Query` | `trains` / `passengers` / `bookings` | Browse all records with nested relationships |
| `Mutation` | `bookTicket(input)` | Validate `availableSeats > 0`, decrement seat count & generate PNR |
| `Mutation` | `cancelTicket(pnr)` | Cancel booking & increment `availableSeats` (prevents double cancellation) |

## Project Structure

```text
assignment-4/
├── data/
│   └── store.json    # Pre-seeded trains (tr-5 has 0 seats for validation test), passengers & bookings
├── src/
│   ├── schema.js     # GraphQL types, enums, nested resolvers, queries & mutations
│   └── store.js      # Persistent JSON storage & ID/PNR generators
├── package.json
├── server.js         # Express + express-graphql server with GraphiQL enabled
└── README.md
```

## How to Run Locally

```bash
cd assignment-4
npm install
npm start
```

Open [http://localhost:4000/graphql](http://localhost:4000/graphql) for the interactive **GraphiQL** explorer (or [http://localhost:4000](http://localhost:4000) for quick copy-paste examples).

## Sample Queries & Mutations

### 1. Filter trains by route
```graphql
query {
  searchTrains(source: "Mumbai", destination: "New Delhi") {
    id
    trainNumber
    name
    availableSeats
  }
}
```

### 2. Fetch nested booking by PNR
```graphql
query {
  bookingByPNR(pnr: "PNR1002451") {
    pnr
    seatClass
    status
    train {
      name
      trainNumber
      availableSeats
    }
    passenger {
      name
      age
      bookings {
        pnr
        status
      }
    }
  }
}
```

### 3. Book a ticket (existing passenger)
```graphql
mutation {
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
}
```

### 4. Test sold-out validation (`tr-5` has `availableSeats: 0`)
```graphql
mutation {
  bookTicket(input: {
    trainId: "tr-5"
    passengerName: "Neha Gupta"
    passengerAge: 26
    seatClass: SLEEPER
  }) {
    pnr
    status
  }
}
```

### 5. Cancel a ticket (restores seat count)
```graphql
mutation {
  cancelTicket(pnr: "PNR1002451") {
    pnr
    status
    train { name availableSeats }
  }
}
```
