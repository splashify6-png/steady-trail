import type { Address } from "viem";
import { Map } from "lucide-react";
import type { Hex } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { SteadyTrailcdb4Abi, SteadyTrailcdb4Address } from "../contracts";
import { chain, publicClient } from "../lib/chain";
import { DAY, G, P, T, gd, left, none, same, who, type Act, type Ctx, type Product, type View } from "../studio/kit";

const address = SteadyTrailcdb4Address[chain.id];
const load = (user: Address) => publicClient.readContract({ address: address!, abi: SteadyTrailcdb4Abi, functionName: "look", args: [user], authorizationList: undefined });
type Data = Awaited<ReturnType<typeof load>>;
const NOBODY = "0x" + "0".repeat(40) as Address;
const sample: Data = { time: T, trails: 3n, finds: 57n, found: 2n, trail: { id: 2n, maker: P(3), name: "Freshers’ treasure run", clues: ["Where the morning buses stop", "Under the clock that’s always late", "The loudest corner of the library", "Where every match is won"], keys: [NOBODY, NOBODY, NOBODY, NOBODY], prize: G(3000), winners: 10n, finished: 4n, made: T - 200000n, closed: false }, finishers: [P(4), P(5), P(6), P(7)] };
/** Each spot's secret is made on the maker's phone and travels only inside its printed code. */
const spotKey = (key: string) => "treasure-trail:" + key.toLowerCase();
const saved = (key: string) => { try { return localStorage.getItem(spotKey(key)); } catch { return null; } };
const scanned = () => { const [, id, spot, secret] = /^#find=([0-9]+)[.]([0-3])[.](0x[0-9a-f]{64})$/.exec(location.hash) ?? []; return secret ? { id: BigInt(id), spot: BigInt(spot), secret: secret as Hex } : undefined; };
const codeLink = (id: bigint, spot: number, secret: string) => location.href.split("#")[0] + "#find=" + id + "." + spot + "." + secret;

/** Draws a QR code for a link of up to 192 letters. */
export function qrCells(text: string): boolean[][] {
  const size = 49, blocks = 2, each = 97, extra = 24, bytes = [...new TextEncoder().encode(text)];
  if (bytes.length > 192) throw new Error("That link is too long for a code.");
  const bits: number[] = [], put = (value: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((value >> i) & 1); };
  put(4, 4); put(bytes.length, 8); for (const b of bytes) put(b, 8);
  put(0, Math.min(4, blocks * each * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = Array.from({ length: bits.length / 8 }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((n, b) => n * 2 + b, 0));
  for (let i = 0; data.length < blocks * each; i++) data.push(i % 2 ? 17 : 236);
  // Reed-Solomon over GF(256), so a scuffed print still scans.
  const exp: number[] = [], log: number[] = []; for (let i = 0, x = 1; i < 255; i++) { exp[i] = x; log[x] = i; x = x * 2 ^ (x > 127 ? 285 : 0); }
  const times = (a: number, b: number) => a && b ? exp[(log[a] + log[b]) % 255] : 0;
  let gen = [1]; for (let i = 0; i < extra; i++) gen = [...gen, 0].map((c, k) => c ^ (k ? times(gen[k - 1], exp[i]) : 0));
  const parts = Array.from({ length: blocks }, (_, i) => data.slice(i * each, (i + 1) * each));
  const checks = parts.map((part) => { const rest = [...part, ...Array<number>(extra).fill(0)]; for (let i = 0; i < part.length; i++) { const lead = rest[i]; if (lead) gen.forEach((c, k) => { rest[i + k] ^= times(c, lead); }); } return rest.slice(part.length); });
  const stream = [...Array.from({ length: each }, (_, i) => parts.map((p) => p[i])).flat(), ...Array.from({ length: extra }, (_, i) => checks.map((c) => c[i])).flat()];
  const grid = Array.from({ length: size }, () => Array<boolean>(size).fill(false)), fixed = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const set = (x: number, y: number, on: boolean) => { if (x >= 0 && y >= 0 && x < size && y < size) { grid[y][x] = on; fixed[y][x] = true; } };
  for (let i = 0; i < size; i++) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) { const r = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, r !== 2 && r !== 4); }
  for (const cy of [6, 24, 42]) for (const cx of [6, 24, 42]) if (!((cx === 6 && cy !== 24) || (cy === 6 && cx !== 24)) || (cx === 42 && cy === 42)) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  // Low correction with mask 0, then the version number, each with its own check bits.
  let format = 8; for (let i = 0; i < 10; i++) format = format * 2 ^ (format >> 9) * 1335; format = (8 << 10 | format) ^ 21522;
  const f = (i: number) => ((format >> i) & 1) === 1;
  for (let i = 0; i < 6; i++) set(8, i, f(i)); set(8, 7, f(6)); set(8, 8, f(7)); set(7, 8, f(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, f(i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, f(i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, f(i)); set(8, size - 8, true);
  let version = 8; for (let i = 0; i < 12; i++) version = version * 2 ^ (version >> 11) * 7973; version = 8 << 12 | version;
  for (let i = 0; i < 18; i++) { const on = ((version >> i) & 1) === 1, a = size - 11 + i % 3, b = Math.floor(i / 3); set(a, b, on); set(b, a, on); }
  let at = 0; for (let right = size - 1; right > 0; right -= 2) { if (right === 6) right = 5; for (let step = 0; step < size; step++) for (let k = 0; k < 2; k++) { const x = right - k, y = ((right + 1) & 2) === 0 ? size - 1 - step : step; if (fixed[y][x]) continue; const on = at < stream.length * 8 && ((stream[at >> 3] >> (7 - (at & 7))) & 1) === 1; at++; grid[y][x] = on !== ((x + y) % 2 === 0); } }
  return grid;
}
function Qr({ text }: { text: string }) {
  const grid = qrCells(text);
  return <svg viewBox="-4 -4 57 57" role="img" aria-label="A code to scan" shapeRendering="crispEdges"><rect x="-4" y="-4" width="57" height="57" fill="#fff" /><path d={grid.flatMap((row, y) => row.map((on, x) => on ? "M" + x + " " + y + "h1v1h-1z" : "")).join("")} fill="#000" /></svg>;
}

function view({ d, me, now }: Ctx<Data>): View {
  const t = d.trail, live = d.trails > 0n && !t.closed, maker = live && same(t.maker, me), found = Number(d.found), code = scanned(), here = live && code && code.id === t.id ? code : undefined, each = t.winners ? t.prize / t.winners : 0n, codes = maker ? t.keys.map(saved) : [], spots = [[62, 196], [142, 120], [236, 176], [318, 74]];
  const make: Act = { label: "Make a trail", done: "Now print your codes", method: "makeTrail", fields: [{ key: "name", label: "Trail name", kind: "text", hint: "Freshers’ treasure run" }, ...[1, 2, 3, 4].map((i) => ({ key: "c" + i, label: "Clue " + i, kind: "text" as const, hint: ["Where the morning buses stop", "Under the clock that’s always late", "The loudest corner of the library", "Where every match is won"][i - 1] })), { key: "prize", label: "Total prize (G$)", kind: "gd", hint: "1000" }, { key: "winners", label: "Shared by the first…", kind: "pick", start: "5", options: [["1", "1 person"], ["3", "3 people"], ["5", "5 people"], ["10", "10 people"], ["20", "20 people"]] }],
    args: (f) => { const words = [f.text("name"), f.text("c1"), f.text("c2"), f.text("c3"), f.text("c4")], prize = f.gd("prize"), secrets = [0, 1, 2, 3].map(() => generatePrivateKey()), keys = secrets.map((s) => privateKeyToAccount(s).address); keys.forEach((key, i) => localStorage.setItem(spotKey(key), secrets[i])); return [words, keys, prize, f.int("winners")]; }, spend: (f) => f.gd("prize") };
  const claim: Act | false = here !== undefined && !maker && Number(here.spot) === found && { label: "Claim spot " + (found + 1), done: found === 3 ? "You finished the trail" : "Found it. Next clue is open", method: "claimSpot", args: async () => { const hash = await publicClient.readContract({ address: address!, abi: SteadyTrailcdb4Abi, functionName: "findHash", args: [here.id, here.spot, me], authorizationList: undefined }); return [here.id, here.spot, await privateKeyToAccount(here.secret).signMessage({ message: { raw: hash } })]; } };
  return {
    scene: <svg className="map" viewBox="0 0 380 260" role="img" aria-label={found + " of 4 spots found"}><path d="M8 20l90-12 92 14 92-14 90 12v226l-90 10-92-12-92 12-90-10z" fill="#f6e3b8" stroke="var(--accent)" strokeWidth="4" strokeLinejoin="round" /><path d="M98 8v238M190 22v222M282 8v240" stroke="var(--accent)" strokeOpacity=".16" strokeWidth="2" /><path d="M20 70q40-20 70 6t70-8M210 226q40-22 80 2t80-10" stroke="#7bb7c9" strokeWidth="7" fill="none" opacity=".6" /><path d="M62 196Q80 130 142 120T236 176 318 74" fill="none" stroke="var(--accent)" strokeWidth="5" strokeDasharray="3 13" strokeLinecap="round" />
      {spots.map(([x, y], i) => i === 3 && found < 4 ? <path key={i} d={"M" + (x - 15) + " " + (y - 15) + "l30 30m0-30l-30 30"} stroke="#c1121f" strokeWidth="9" strokeLinecap="round" /> : <g key={i}><path d={"M" + x + " " + (y + 6) + "c-26-28-18-48 0-48s26 20 0 48z"} fill={i < found ? "var(--spark)" : i === found ? "#c1121f" : "#fff"} stroke="#17151c" strokeWidth="3" /><text x={x} y={y - 17} textAnchor="middle" fontSize="15" fontWeight="800" fill={i === found ? "#fff" : "#17151c"}>{i + 1}</text></g>)}</svg>,
    stats: [["Prize each", gd(each)], ["Prizes left", live ? String(t.winners - t.finished) : "0"], ["Spots found, all time", String(d.finds)]],
    title: !live ? "Hide something" : maker ? "Print and hide your codes" : claim ? "You found spot " + (found + 1) : found === 4 ? "You finished" : "Clue " + (found + 1), text: !live ? "Four clues, four codes, one prize. Send your friends running." : maker ? "Each code belongs to one spot. Hunters scan them in order." : here && Number(here.spot) > found ? "This is spot " + (Number(here.spot) + 1) + ", but you still need spot " + (found + 1) + "." : claim ? "Claim it to open the next clue." : found === 4 ? "The prize went to your wallet." : "“" + t.clues[found] + "”",
    acts: [claim, !live && make, maker && now >= Number(t.made) + 14 * DAY && { label: "Close and take back the rest", done: "Trail closed", method: "closeTrail", args: () => [t.id] }],
    extra: maker && (codes.every(Boolean) ? <section className="panel"><h2>Your four codes</h2><div className="codes">{codes.map((secret, i) => <figure key={i}><Qr text={codeLink(t.id, i, secret!)} />Spot {i + 1}</figure>)}</div><button type="button" className="second" onClick={() => print()}>Print them</button></section> : <section className="panel"><p>The codes are on the phone you made this trail with. Open the app there to print them.</p></section>),
    list: { title: "First to finish", empty: "Nobody has finished yet.", cards: d.finishers.map((f, i) => ({ id: f, title: i + 1 + ". " + who(f, me), value: gd(each), tag: "Finished", tone: "good" })) },
  };
}

export const product: Product<Data> = { address, abi: SteadyTrailcdb4Abi, icon: Map, load, sample, view,
  layout: [["map-top",["scene","words"]],["satchel",["next","extra","stats","list","how"]]],
  how: [
  "Write four clues and choose the prize. You get a code to print for each spot.",
  "Hide the codes. Clue 1 leads to spot 1, and so on.",
  "Hunters scan each code with their phone camera and claim the spot, in order.",
  "Each find opens the next clue.",
  "The first to finish share the prize. After 14 days the maker can take back what’s left.",
  "Your codes stay on the phone you made them on, so print or save them that day."
] };
