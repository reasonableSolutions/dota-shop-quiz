import { boolean, integer, pgTable, varchar } from "drizzle-orm/pg-core";

export const itemsTable = pgTable("items", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  icon: varchar({ length: 255 }).notNull(),
  basicCost: integer(),
  components: integer().array(),
  usedIn: integer().array(),
  recipeCost: integer(),
  active: boolean().notNull(),
});
