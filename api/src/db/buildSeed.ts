/*
 * Throwaway generator: rebuilds itemSeed.json with the reworked schema.
 *
 *  - cost    : recursive total computed from the *original* curated seed tree
 *              (base item -> basicCost; built item -> recipeCost + sum(components))
 *  - stats   : passive stat bonuses from dotaconstants attrib entries that carry a
 *              `display` template (ability params like aura_radius have none)
 *  - active  : dotaconstants abilities with type active/use/toggle
 *  - passive : dotaconstants abilities with type passive
 *  - fluff   : dotaconstants `lore`
 *
 * Reads the immutable backup at /tmp/itemSeed.source.json (so it is re-runnable)
 * and /tmp/dota_items.json, and writes api/src/db/itemSeed.json.
 *
 * Run: cd api && npx tsx src/db/buildSeed.ts
 */
import * as fs from "fs";
import * as path from "path";

const SOURCE = "/tmp/itemSeed.source.json";
const DOTA = "/tmp/dota_items.json";
const OUT = path.join(__dirname, "itemSeed.json");

type SeedItem = {
  id: number;
  name: string;
  icon: string;
  basicCost: number | null;
  components: number[] | null;
  usedIn: number[] | null;
  recipeCost: number | null;
  active?: unknown;
};

const items: SeedItem[] = JSON.parse(fs.readFileSync(SOURCE, "utf8"));
const dota: Record<string, any> = JSON.parse(fs.readFileSync(DOTA, "utf8"));

// dotaconstants is keyed by internal name; index by display name to match the seed.
const byDname: Record<string, any> = {};
for (const e of Object.values(dota)) {
  if (e && typeof e === "object" && (e as any).dname) byDname[(e as any).dname] = e;
}

// seed.name -> dotaconstants dname, for names that don't match verbatim.
const alias: Record<string, string> = {};

const byId: Record<number, SeedItem> = Object.fromEntries(items.map((i) => [i.id, i]));
function totalCost(id: number): number {
  const it = byId[id];
  if (!it) return 0;
  if (it.components && it.components.length) {
    let sum = it.recipeCost || 0;
    for (const c of it.components) sum += totalCost(c);
    return sum;
  }
  return it.basicCost || 0;
}

// noun portion of a display template, e.g. "+ {value}% Lifesteal" -> "lifesteal"
const statNoun = (display: string) =>
  display.replace("{value}", "").replace(/^[+\-\s]+/, "").replace("%", "").replace(/\(.*?\)/g, "").trim().toLowerCase();

function statsFrom(e: any): string[] | null {
  if (!e || !e.attrib) return null;
  // bonuses whose noun exactly matches a named ability (e.g. the "Lifesteal" passive)
  // are granted by that ability, not intrinsic to the item -> exclude them.
  const abilityTitles = new Set((e.abilities || []).map((a: any) => String(a.title).toLowerCase()));
  const out = e.attrib
    // passive stat bonuses carry a `display` template; skip placeholder zero values
    .filter((a: any) => a.display && parseFloat(a.value) !== 0)
    // keep only intrinsic stats, not ability-granted bonuses (lifesteal, spell lifesteal, ...)
    .filter((a: any) => !abilityTitles.has(statNoun(a.display)))
    .map((a: any) => String(a.display).replace("{value}", a.value).replace(/\+\s+/, "+").trim())
    // keep only "+/-" bonus lines; drops ability descriptors like "COOLDOWN: 13"
    .filter((s: string) => /^[+\-]/.test(s));
  return out.length ? out : null;
}

function abilityTitles(e: any, types: string[]): string[] | null {
  if (!e || !e.abilities) return null;
  const out = [...new Set(e.abilities.filter((a: any) => types.includes(a.type)).map((a: any) => a.title))];
  return out.length ? (out as string[]) : null;
}

const unmatched: string[] = [];
const costMismatch: string[] = [];

const result = items.map((it) => {
  const e = byDname[alias[it.name] || it.name];
  if (!e) unmatched.push(`${it.id} ${it.name}`);
  const cost = totalCost(it.id) || null;
  if (e && cost && e.cost && cost !== e.cost) costMismatch.push(`${it.name}: seed=${cost} dota=${e.cost}`);
  return {
    id: it.id,
    name: it.name,
    icon: it.icon,
    cost,
    components: it.components,
    usedIn: it.usedIn,
    recipeCost: it.recipeCost,
    stats: e ? statsFrom(e) : null,
    active: e ? abilityTitles(e, ["active", "use", "toggle"]) : null,
    passive: e ? abilityTitles(e, ["passive"]) : null,
    fluff: e ? (e.lore || null) : null,
  };
});

fs.writeFileSync(OUT, JSON.stringify(result, null, 2) + "\n");
console.log(`wrote ${result.length} items to ${OUT}`);
console.log(`\nunmatched (${unmatched.length}):`);
unmatched.forEach((u) => console.log("  " + u));
console.log(`\ncost mismatches seed-vs-dota (${costMismatch.length}):`);
costMismatch.forEach((c) => console.log("  " + c));
