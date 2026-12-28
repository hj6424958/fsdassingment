const {
  GraphQLSchema,
  GraphQLObjectType,
  GraphQLInputObjectType,
  GraphQLEnumType,
  GraphQLList,
  GraphQLNonNull,
  GraphQLID,
  GraphQLString,
  GraphQLInt,
  GraphQLError,
} = require('graphql');

const { readStore, writeStore, generatePassengerId, generatePNR } = require('./store');

function createCustomError(message, code) {
  return new GraphQLError(message, undefined, undefined, undefined, undefined, undefined, {
    code,
  });
}

// Enum: SeatClass
const SeatClassEnum = new GraphQLEnumType({
  name: 'SeatClass',
  description: 'Available travel seat classes',
  values: {
    SLEEPER: { value: 'SLEEPER', description: 'Sleeper Class (SL)' },
    AC_3: { value: 'AC_3', description: 'AC 3-Tier (3A)' },
    AC_2: { value: 'AC_2', description: 'AC 2-Tier (2A)' },
  },
});

// Enum: BookingStatus
const BookingStatusEnum = new GraphQLEnumType({
  name: 'BookingStatus',
  description: 'Current status of a railway ticket booking',
  values: {
    CONFIRMED: { value: 'CONFIRMED', description: 'Seat confirmed and reserved' },
    CANCELLED: { value: 'CANCELLED', description: 'Ticket cancelled and seat released' },
  },
});

// Type: Train
const TrainType = new GraphQLObjectType({
  name: 'Train',
  description: 'Represents a railway train and its live seat availability',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    trainNumber: { type: new GraphQLNonNull(GraphQLString) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    source: { type: new GraphQLNonNull(GraphQLString) },
    destination: { type: new GraphQLNonNull(GraphQLString) },
    availableSeats: { type: new GraphQLNonNull(GraphQLInt) },
  }),
});

// Type: Passenger (with nested bookings list)
const PassengerType = new GraphQLObjectType({
  name: 'Passenger',
  description: 'Represents a passenger with their nested ticket bookings',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    age: { type: new GraphQLNonNull(GraphQLInt) },
    bookings: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(BookingType))),
      description: 'Nested list of all bookings belonging to this passenger',
      resolve: (passenger) => {
        const store = readStore();
        return store.bookings.filter((b) => b.passengerId === passenger.id);
      },
    },
  }),
});

// Type: Booking (with nested train & passenger objects)
const BookingType = new GraphQLObjectType({
  name: 'Booking',
  description: 'Represents a railway ticket booking linked to a train and a passenger',
  fields: () => ({
    pnr: { type: new GraphQLNonNull(GraphQLID) },
    train: {
      type: new GraphQLNonNull(TrainType),
      description: 'Nested train details for this ticket',
      resolve: (booking) => {
        const store = readStore();
        return store.trains.find((t) => t.id === booking.trainId);
      },
    },
    passenger: {
      type: new GraphQLNonNull(PassengerType),
      description: 'Nested passenger details for this ticket',
      resolve: (booking) => {
        const store = readStore();
        return store.passengers.find((p) => p.id === booking.passengerId);
      },
    },
    seatClass: { type: new GraphQLNonNull(SeatClassEnum) },
    status: { type: new GraphQLNonNull(BookingStatusEnum) },
  }),
});

// Input Type: BookingInput
const BookingInputType = new GraphQLInputObjectType({
  name: 'BookingInput',
  description:
    'Input payload to book a ticket. Provide either an existing passengerId, or passengerName and passengerAge to register a new passenger.',
  fields: {
    trainId: {
      type: new GraphQLNonNull(GraphQLID),
      description: 'ID of the train to book (e.g., "tr-1")',
    },
    passengerId: {
      type: GraphQLID,
      description: 'Existing passenger ID (e.g., "ps-1")',
    },
    passengerName: {
      type: GraphQLString,
      description: 'New passenger name (used if passengerId is omitted)',
    },
    passengerAge: {
      type: GraphQLInt,
      description: 'New passenger age in years (used if passengerId is omitted)',
    },
    seatClass: {
      type: new GraphQLNonNull(SeatClassEnum),
      description: 'Desired seat class: SLEEPER, AC_3, or AC_2',
    },
  },
});

// Root Query
const RootQueryType = new GraphQLObjectType({
  name: 'Query',
  fields: {
    searchTrains: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(TrainType))),
      description: 'Filter trains by source and/or destination route and inspect live seats',
      args: {
        source: { type: GraphQLString },
        destination: { type: GraphQLString },
      },
      resolve: (_, args) => {
        const { trains } = readStore();
        const src = args.source ? String(args.source).trim().toLowerCase() : '';
        const dst = args.destination ? String(args.destination).trim().toLowerCase() : '';

        return trains.filter((train) => {
          const matchSrc = !src || train.source.toLowerCase().includes(src);
          const matchDst = !dst || train.destination.toLowerCase().includes(dst);
          return matchSrc && matchDst;
        });
      },
    },
    bookingByPNR: {
      type: BookingType,
      description: 'Fetch nested ticket, train, and passenger information by PNR',
      args: {
        pnr: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve: (_, { pnr }) => {
        const { bookings } = readStore();
        const target = String(pnr).trim().toUpperCase();
        const booking = bookings.find((b) => String(b.pnr).toUpperCase() === target);
        if (!booking) {
          throw createCustomError(`Booking with PNR "${pnr}" was not found.`, 'BOOKING_NOT_FOUND');
        }
        return booking;
      },
    },
    trains: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(TrainType))),
      description: 'List all trains',
      resolve: () => readStore().trains,
    },
    passengers: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(PassengerType))),
      description: 'List all passengers with their nested bookings',
      resolve: () => readStore().passengers,
    },
    bookings: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(BookingType))),
      description: 'List all bookings with nested train and passenger details',
      resolve: () => readStore().bookings,
    },
  },
});

// Root Mutation
const RootMutationType = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    bookTicket: {
      type: new GraphQLNonNull(BookingType),
      description: 'Validate seat availability, decrement availableSeats, and generate a PNR',
      args: {
        input: { type: new GraphQLNonNull(BookingInputType) },
      },
      resolve: (_, { input }) => {
        const store = readStore();

        const train = store.trains.find((t) => t.id === input.trainId);
        if (!train) {
          throw createCustomError(
            `Train with ID "${input.trainId}" does not exist.`,
            'TRAIN_NOT_FOUND'
          );
        }

        if (train.availableSeats <= 0) {
          throw createCustomError(
            `No seats available on ${train.name} (${train.trainNumber}). Booking rejected because availableSeats is ${train.availableSeats}.`,
            'NO_SEATS_AVAILABLE'
          );
        }

        let passenger;
        if (input.passengerId) {
          passenger = store.passengers.find((p) => p.id === input.passengerId);
          if (!passenger) {
            throw createCustomError(
              `Passenger with ID "${input.passengerId}" was not found.`,
              'PASSENGER_NOT_FOUND'
            );
          }
        } else {
          const name = input.passengerName ? String(input.passengerName).trim() : '';
          const age = input.passengerAge;
          if (!name || age === undefined || age === null) {
            throw createCustomError(
              'Provide either passengerId or both passengerName and passengerAge.',
              'INVALID_PASSENGER_INPUT'
            );
          }
          if (!Number.isInteger(age) || age < 1 || age > 120) {
            throw createCustomError(
              'Passenger age must be a whole number between 1 and 120.',
              'INVALID_PASSENGER_AGE'
            );
          }

          passenger = {
            id: generatePassengerId(store.passengers),
            name,
            age,
          };
          store.passengers.push(passenger);
        }

        // Decrement live seat count and generate unique PNR
        train.availableSeats -= 1;

        const newBooking = {
          pnr: generatePNR(store.bookings),
          trainId: train.id,
          passengerId: passenger.id,
          seatClass: input.seatClass,
          status: 'CONFIRMED',
        };

        store.bookings.push(newBooking);
        writeStore(store);

        return newBooking;
      },
    },
    cancelTicket: {
      type: new GraphQLNonNull(BookingType),
      description: 'Cancel a confirmed booking by PNR and restore available seat count',
      args: {
        pnr: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve: (_, { pnr }) => {
        const store = readStore();
        const target = String(pnr).trim().toUpperCase();
        const booking = store.bookings.find((b) => String(b.pnr).toUpperCase() === target);

        if (!booking) {
          throw createCustomError(`Booking with PNR "${pnr}" was not found.`, 'BOOKING_NOT_FOUND');
        }

        if (booking.status === 'CANCELLED') {
          throw createCustomError(
            `Booking "${booking.pnr}" is already cancelled. Seat count was already restored.`,
            'ALREADY_CANCELLED'
          );
        }

        const train = store.trains.find((t) => t.id === booking.trainId);
        if (train) {
          train.availableSeats += 1;
        }

        booking.status = 'CANCELLED';
        writeStore(store);

        return booking;
      },
    },
  },
});

const schema = new GraphQLSchema({
  query: RootQueryType,
  mutation: RootMutationType,
});

module.exports = { schema };
