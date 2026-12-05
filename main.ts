// Funniest Screenshot on Your Phone — entry program.
// Writes the phone screenshot to /output/entry.png. The gate accepts a
// whole PNG or JPEG of at most 1 MiB and 1024x1024 pixels; the
// screenshot ships as entry.png (1024x1024 PNG, rendered
// deterministically with Pillow) and this program validates it against
// the gate (PNG signature, IHDR dimensions, byte cap) before writing.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The screenshot is the entry; this program is its gate-checked delivery.
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const bytes = readFileSync(source);

if (bytes.length > 1_048_576) throw new Error('entry.png over the 1 MiB gate');
const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
for (let i = 0; i < 8; i++) if (bytes[i] !== sig[i]) throw new Error('entry.png missing PNG signature');
const w = bytes.readUInt32BE(16);
const h = bytes.readUInt32BE(20);
if (w !== 1024 || h !== 1024) throw new Error(`entry.png is ${w}x${h}, gate wants 1024x1024`);

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, 'entry.png'));
console.log(`entry.png written: ${bytes.length} bytes, ${w}x${h}`);
