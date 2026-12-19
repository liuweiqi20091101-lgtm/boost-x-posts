// Entry for make.fun's "Boost make.fun's newest posts on X" bounty.
// The entry itself is the list of X posts in POSTS.json; this program
// validates that list (1-4 public post URLs from one account) and prints it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const raw = fs.readFileSync(path.join(here, 'POSTS.json'), 'utf8');
const data = JSON.parse(raw);
const posts: unknown = data.posts;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error('POSTS.json must name between 1 and 4 posts');
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
let account = '';
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string') throw new Error('each post must be a URL string');
  const match = pattern.exec(post);
  if (!match) throw new Error(`not an X post URL: ${post}`);
  if (seen.has(post)) throw new Error(`duplicate post: ${post}`);
  seen.add(post);
  const handle = match[2].toLowerCase();
  if (account === '') account = handle;
  else if (handle !== account) throw new Error('all posts must come from one account');
}

const lines = posts.map((post, i) => `${i + 1}. ${post}`);
// Score is read by make.fun from X itself (likes + 2*reposts + 2*quotes);
// this program only proves the handed-in list is well formed.
const out = `Boost make.fun's newest posts on X\naccount: @${account}\nposts: ${posts.length}\n${lines.join('\n')}\n`;
process.stdout.write(out);

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'posts.out'), out);
}
