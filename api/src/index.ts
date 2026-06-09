import express, { response } from "express";
import db from "./db";
import { and, eq, inArray, notInArray, sql } from 'drizzle-orm';
import { itemsTable } from "./db/schema";

const app = express();
app.use(express.json());

app.post('/item/create', async (req, res) => {
  try {
    const items: typeof itemsTable.$inferInsert[] = req.body;
    await db.insert(itemsTable).values(items);
    const singleOrPlural = Array.isArray(req.body) ? "Items" : "Item"
    res.json({ response: singleOrPlural + " created" });
  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});

app.get('/items/showall', async (req, res) => {
  try {
    const items = await db.select().from(itemsTable);
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});

app.get('/item/:id', async (req, res) => {
  const itemId = parseInt(req.params.id);
  const item = await db.select().from(itemsTable).where(eq(itemsTable.id, itemId));
  res.json(item)
});

app.patch('/item/update', async (req, res) => {
  try {
    const items: typeof itemsTable.$inferInsert[] = req.body;
    await db.transaction(async (tx) => {
      await Promise.all(
        items.map((item) =>
          tx.update(itemsTable).set({
            icon: item.icon,
            cost: item.cost,
            components: item.components,
            usedIn: item.usedIn,
            recipeCost: item.recipeCost,
            stats: item.stats,
            active: item.active,
            passive: item.passive,
            fluff: item.fluff,
          }).where(eq(itemsTable.name, item.name))
        )
      );
    });
    const singleOrPlural = Array.isArray(req.body) ? "Items" : "Item"
    res.json({ response: singleOrPlural + " updated" });
  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});

app.delete('/item/:id', async (req, res) => {
  const itemId = parseInt(req.params.id);
  await db.delete(itemsTable).where(eq(itemsTable.id, itemId));
  res.json({ response: "Item Deleted" })
});

app.delete('/items/deleteall', async (req, res) => {
  await db.delete(itemsTable);
  res.json({ response: "Items Deleted" })
});

//change to start game
app.get('/startgame', async (req, res) => {
  try {
    //get first item to be guessed
    const [item] = await db
      .select()
      .from(itemsTable)
      .where(sql`array_length(${itemsTable.components}, 1) > 0`)
      .orderBy(sql`RANDOM()`)
      .limit(1);
    const invalidFillers = new Set([...(item.components ?? []), item.id])

    //query for components of item
    const componentsQuery = db.select().from(itemsTable)
      .where(inArray(itemsTable.id, item.components ?? []));

    //query for incorrect items
    const randomQuery = db.select().from(itemsTable)
      .where(and(
        sql`array_length(${itemsTable.usedIn}, 1) > 1`,
        notInArray(itemsTable.id, [...invalidFillers])
      ))
      .limit(10 - (item.components?.length ?? 0));

    //db request for the union of the above, to fill out the question choices
    const combined = componentsQuery.union(randomQuery).as('combined');
    const fillers = await db.select().from(combined).orderBy(sql`RANDOM()`);

    // console.log([item, invalidFillers, fillers, 2*(item.components?.length ?? 0)])
    res.json([item, fillers])
  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});