import { Router, type IRouter } from "express";
import * as store from "../lib/store";

const router: IRouter = Router();

router.get("/menu", (req, res): void => {
  try {
    res.json(store.findAll());
  } catch (err) {
    req.log.error({ err }, "Failed to fetch menu items");
    res.status(500).json({ error: "Failed to fetch menu items" });
  }
});

router.get("/menu/:id", (req, res): void => {
  try {
    const item = store.findById(req.params.id);

    if (!item) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    res.json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch menu item");
    res.status(500).json({ error: "Failed to fetch menu item" });
  }
});

router.post("/menu", (req, res): void => {
  try {
    const { name, category, price, description, available } = req.body;

    if (!name || !category || price == null) {
      res.status(400).json({
        error: "name, category, and price are required",
      });
      return;
    }

    const item = store.insertOne({
      name: String(name),
      category: String(category),
      price: Number(price),
      description: String(description ?? ""),
      available: available !== false,
    });

    res.status(201).json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to create menu item");
    res.status(500).json({ error: "Failed to create menu item" });
  }
});

router.put("/menu/:id", (req, res): void => {
  try {
    const { name, category, price, description, available } = req.body;

    const patch: Partial<store.MenuItem> = {};

    if (name !== undefined) patch.name = String(name);
    if (category !== undefined) patch.category = String(category);
    if (price !== undefined) patch.price = Number(price);
    if (description !== undefined) patch.description = String(description);
    if (available !== undefined) patch.available = Boolean(available);

    const updated = store.updateOne(req.params.id, patch);

    if (!updated) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Failed to update menu item");
    res.status(500).json({ error: "Failed to update menu item" });
  }
});

router.delete("/menu/:id", (req, res): void => {
  try {
    const deleted = store.deleteOne(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete menu item");
    res.status(500).json({ error: "Failed to delete menu item" });
  }
});

export default router;