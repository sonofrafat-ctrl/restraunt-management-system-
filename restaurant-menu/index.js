import { MongoClient } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server";
import { execSync } from "child_process";
import path from "path";

const MONGOD_PATH = "/home/runner/.nix-profile/bin/mongod";

const DB_NAME = "RestaurantDB";
const COLLECTION_NAME = "Menu";

async function run() {
  console.log("Starting embedded MongoDB...");

  const mongod = await MongoMemoryServer.create({
    binary: { version: "7.0.14" },
  });

  const uri = mongod.getUri();
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("Connected to MongoDB (embedded)\n");

    const db = client.db(DB_NAME);
    const menu = db.collection(COLLECTION_NAME);

    // ─── INSERT ───────────────────────────────────────────────────────────────
    console.log("=== INSERT: Adding menu items ===");

    const items = [
      {
        name: "Margherita Pizza",
        category: "Main",
        price: 12.99,
        description: "Classic tomato sauce, mozzarella, fresh basil",
        available: true,
      },
      {
        name: "Caesar Salad",
        category: "Starter",
        price: 8.49,
        description: "Romaine lettuce, croutons, parmesan, Caesar dressing",
        available: true,
      },
      {
        name: "Grilled Salmon",
        category: "Main",
        price: 22.5,
        description: "Atlantic salmon with lemon butter and seasonal vegetables",
        available: true,
      },
      {
        name: "Chocolate Lava Cake",
        category: "Dessert",
        price: 7.99,
        description: "Warm chocolate cake with a molten center, served with ice cream",
        available: true,
      },
      {
        name: "Garlic Bread",
        category: "Starter",
        price: 4.5,
        description: "Toasted baguette with garlic butter and herbs",
        available: true,
      },
    ];

    const insertResult = await menu.insertMany(items);
    console.log(`Inserted ${insertResult.insertedCount} menu items.\n`);

    // ─── FIND ─────────────────────────────────────────────────────────────────
    console.log("=== FIND: All menu items ===");
    const allItems = await menu.find({}).toArray();
    allItems.forEach((item) => {
      console.log(
        `  [${item.category}] ${item.name} - $${item.price.toFixed(2)}`
      );
    });
    console.log();

    console.log("=== FIND: Starters only ===");
    const starters = await menu.find({ category: "Starter" }).toArray();
    starters.forEach((item) => {
      console.log(`  ${item.name} - $${item.price.toFixed(2)}`);
    });
    console.log();

    // ─── UPDATE ───────────────────────────────────────────────────────────────
    console.log("=== UPDATE: Raise Margherita Pizza price to $14.99 ===");
    const updateResult = await menu.updateOne(
      { name: "Margherita Pizza" },
      {
        $set: {
          price: 14.99,
          description:
            "Classic tomato sauce, mozzarella, fresh basil — now with truffle oil",
        },
      }
    );
    console.log(
      `Matched: ${updateResult.matchedCount}, Modified: ${updateResult.modifiedCount}`
    );
    const updated = await menu.findOne({ name: "Margherita Pizza" });
    console.log(
      `  Updated → ${updated.name}: $${updated.price.toFixed(2)} — ${updated.description}`
    );
    console.log();

    console.log("=== UPDATE: Mark Garlic Bread as unavailable ===");
    const unavailResult = await menu.updateOne(
      { name: "Garlic Bread" },
      { $set: { available: false } }
    );
    console.log(
      `Matched: ${unavailResult.matchedCount}, Modified: ${unavailResult.modifiedCount}\n`
    );

    // ─── DELETE ───────────────────────────────────────────────────────────────
    console.log("=== DELETE: Remove unavailable items ===");
    const deleteResult = await menu.deleteMany({ available: false });
    console.log(`Deleted ${deleteResult.deletedCount} item(s).\n`);

    // ─── FINAL STATE ──────────────────────────────────────────────────────────
    console.log("=== FINAL MENU ===");
    const finalMenu = await menu
      .find({})
      .sort({ category: 1, price: 1 })
      .toArray();
    finalMenu.forEach((item) => {
      console.log(
        `  [${item.category}] ${item.name} - $${item.price.toFixed(2)} | ${item.description}`
      );
    });
    console.log();

    console.log("All CRUD operations completed successfully!");
  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  } finally {
    await client.close();
    await mongod.stop();
    console.log("MongoDB stopped. Goodbye!");
  }
}

run();
