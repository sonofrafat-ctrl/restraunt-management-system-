import { randomUUID } from "crypto";

export interface MenuItem {
  _id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  available: boolean;
  createdAt: Date;
}

const store = new Map<string, MenuItem>();

function seed() {
  const items: Omit<MenuItem, "_id" | "createdAt">[] = [
    { name: "Caesar Salad",        category: "Starter",  price: 8.49,  description: "Romaine lettuce, croutons, parmesan, Caesar dressing",             available: true },
    { name: "Garlic Bread",        category: "Starter",  price: 4.50,  description: "Toasted baguette with garlic butter and herbs",                    available: true },
    { name: "Tomato Soup",         category: "Starter",  price: 6.99,  description: "Creamy roasted tomato soup with basil oil",                        available: true },
    { name: "Margherita Pizza",    category: "Main",     price: 12.99, description: "Classic tomato sauce, mozzarella, fresh basil",                    available: true },
    { name: "Grilled Salmon",      category: "Main",     price: 22.50, description: "Atlantic salmon with lemon butter and seasonal vegetables",        available: true },
    { name: "Beef Burger",         category: "Main",     price: 15.99, description: "Angus beef patty, cheddar, lettuce, tomato, special sauce",        available: true },
    { name: "Pasta Carbonara",     category: "Main",     price: 14.50, description: "Spaghetti with pancetta, egg yolk, pecorino, black pepper",        available: true },
    { name: "Chocolate Lava Cake", category: "Dessert",  price: 7.99,  description: "Warm chocolate cake with molten center, served with ice cream",    available: true },
    { name: "Tiramisu",            category: "Dessert",  price: 6.99,  description: "Classic Italian dessert with espresso-soaked ladyfingers",         available: true },
    { name: "Sparkling Water",     category: "Drinks",   price: 2.50,  description: "San Pellegrino 500ml",                                             available: true },
    { name: "House Red Wine",      category: "Drinks",   price: 8.00,  description: "Glass of the chef's selected Merlot",                             available: true },
  ];

  for (const item of items) {
    const id = randomUUID();
    store.set(id, { _id: id, ...item, createdAt: new Date() });
  }
}

seed();

export function findAll(): MenuItem[] {
  return Array.from(store.values()).sort((a, b) =>
    a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
  );
}

export function findById(id: string): MenuItem | undefined {
  return store.get(id);
}

export function insertOne(data: Omit<MenuItem, "_id" | "createdAt">): MenuItem {
  const id = randomUUID();
  const item: MenuItem = { _id: id, ...data, createdAt: new Date() };
  store.set(id, item);
  return item;
}

export function updateOne(id: string, patch: Partial<Omit<MenuItem, "_id" | "createdAt">>): MenuItem | null {
  const item = store.get(id);
  if (!item) return null;
  const updated = { ...item, ...patch };
  store.set(id, updated);
  return updated;
}

export function deleteOne(id: string): boolean {
  return store.delete(id);
}
