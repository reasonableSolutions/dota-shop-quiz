import { integer, pgTable, text, varchar } from "drizzle-orm/pg-core";

export const itemsTable = pgTable("items", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  icon: varchar({ length: 255 }).notNull(),
  cost: integer(),            // full cost of the item (e.g. Arcane Boots = 1500)
  components: integer().array(),
  usedIn: integer().array(),
  recipeCost: integer(),
  stats: text().array(),      // passive stat bonuses, e.g. ["+250 Mana", "+45 Move Speed"]
  active: text().array(),     // active ability names, e.g. ["Berserk"]
  passive: text().array(),    // passive ability names, e.g. ["Guardian Aura"]
  fluff: text(),              // lore / flavor text
});
