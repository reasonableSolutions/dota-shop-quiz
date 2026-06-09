/*
 * Reseed the items table from itemSeed.json.
 *
 * TRUNCATE ... RESTART IDENTITY resets the identity sequence so the bulk insert
 * (in id order, with id stripped so the column regenerates) restores ids 1..N --
 * required because `components`/`usedIn` reference items by id.
 *
 * Run: cd api && npx tsx src/db/seed.ts
 */
import 'dotenv/config';
import * as fs from 'fs';
import * as path from 'path';
import { sql } from 'drizzle-orm';
import db from './index';
import { itemsTable } from './schema';

async function main() {
  const items: any[] = JSON.parse(fs.readFileSync(path.join(__dirname, 'itemSeed.json'), 'utf8'));
  const rows = items.map(({ id, ...rest }) => rest);

  await db.execute(sql`TRUNCATE TABLE items RESTART IDENTITY`);
  await db.insert(itemsTable).values(rows);

  console.log(`seeded ${rows.length} items`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
