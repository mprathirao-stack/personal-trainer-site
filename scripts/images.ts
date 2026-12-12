// Turns the original illustrations (1024px PNGs from a local image model) into the small WebP files
// the site serves, at two widths. Re-encoding drops all embedded metadata (prompts, file paths).
//
//   bun scripts/images.ts <folder with dance.png, strength.png, swim.png, pilates.png>

import sharp from "sharp";

const source = process.argv[2];
if (!source) throw new Error("Usage: bun scripts/images.ts <source folder>");

for (const name of ["dance", "strength", "swim", "pilates"]) {
  for (const width of [480, 800]) {
    const out = `public/img/${name}-${width}.webp`;
    const info = await sharp(`${source}/${name}.png`).resize(width, width).webp({ quality: 78 }).toFile(out);
    console.log(`${out}  ${Math.round(info.size / 1024)} KB`);
  }
}
