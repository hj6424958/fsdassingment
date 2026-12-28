// Experiment 8: MongoDB CRUD Operations
// Run with: mongosh < experiment-8/crud-operations.js
// Or paste each command into mongosh interactively.

// 1. Select (or create) the studentDB database
const studentDb = db.getSiblingDB("studentDB");

// Reset collection only if you want a clean re-run (comment out to keep existing records)
// studentDb.students.drop();

// 2. Insert five student records
const insertResult = studentDb.students.insertMany([
  { name: "Aarav", age: 19, course: "B.Tech CSE", city: "Ghaziabad" },
  { name: "Diya", age: 21, course: "B.Tech IT", city: "Noida" },
  { name: "Kabir", age: 22, course: "BCA", city: "Delhi" },
  { name: "Meera", age: 20, course: "B.Tech CSE", city: "Meerut" },
  { name: "Rohan", age: 23, course: "BCA", city: "Ghaziabad" }
]);
print("2. Inserted count:", Object.keys(insertResult.insertedIds).length);

// 3. Display all student records
print("\n3. All student records:");
printjson(studentDb.students.find().toArray());

// 4. Find students older than 20 years ($gt excludes age === 20)
print("\n4. Students older than 20:");
printjson(studentDb.students.find({ age: { $gt: 20 } }).toArray());

// 5. Update Diya's age to 22 using $set
const updateResult = studentDb.students.updateOne(
  { name: "Diya" },
  { $set: { age: 22 } }
);
print("\n5. Update result:", tojson(updateResult));

// 6. Delete Meera's record
const deleteResult = studentDb.students.deleteOne({ name: "Meera" });
print("\n6. Delete result:", tojson(deleteResult));

// 7. Verify final collection contents
print("\n7. Final student records:");
printjson(studentDb.students.find().toArray());
