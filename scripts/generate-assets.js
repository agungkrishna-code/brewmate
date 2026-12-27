/**
 * Generates Brewmate's PNG assets without any image dependency.
 *
 * The mark: a cup built from four rising blocks of the pour profile, each in a
 * label colour, with the unfilled part of every block showing faintly behind it.
 * Brewmate for the web draws the same mark in its scripts/generate-icons.js.
 *
 * Usage: node scripts/generate-assets.js
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

/* ------------------------------------------------------------------ */
/* PNG encoder                                                         */
/* ------------------------------------------------------------------ */

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let crc = -1;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuffer = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

/** Theme ink, also the splash and adaptive icon background in app.json. */
const INK = [0x16, 0x18, 0x1a];
const WHITE = [0xff, 0xff, 0xff];
/** Guava, apricot, lemon and leaf from src/constants/label-colors.ts. */
const BLOCKS = [
  [0xf0, 0x8a, 0x7e],
  [0xf2, 0xa9, 0x3b],
  [0xe9, 0xd2, 0x4a],
  [0x8d, 0xb2, 0x55],
];

/** Source geometry is authored in a 1024 x 1024 space. */
const DESIGN = 1024;
const CUP = { left: 264, right: 656, top: 338, bottom: 692, corner: 92 };
/** How full each block is, as a share of the cup's height. */
const FILL = [0.27, 0.52, 0.78, 1];
const BLOCK_CORNER = 14;
const HANDLE = { x: 680, y: 486, radius: 68 };
/**
 * Lands in the middle of the image. It balances the heavy cup against the light
 * handle: centring their outer edges instead makes the cup look pushed left.
 */
const CENTER = { x: 488, y: 515 };

/** Fine detail closes up below about 40 px, so small icons get a sturdier cut. */
const REGULAR = { gap: 11, handle: 40, empty: 0.17 };
const SMALL = { gap: 18, handle: 48, empty: 0.24 };

function insideRoundedRect(x, y, left, top, right, bottom, topCorner, bottomCorner) {
  if (x < left || x > right || y < top || y > bottom) return false;
  const upper = y < (top + bottom) / 2;
  const corner = upper ? topCorner : bottomCorner;
  const dx = Math.max(left + corner - x, x - (right - corner), 0);
  const dy = Math.max(upper ? top + corner - y : y - (bottom - corner), 0);
  return dx * dx + dy * dy <= corner * corner;
}

function insideHandle(x, y, thickness) {
  // Starts inside the last block, so no seam shows between the two.
  if (x < CUP.right - 10) return false;
  const distance = x < HANDLE.x ? Math.abs(y - HANDLE.y) : Math.hypot(x - HANDLE.x, y - HANDLE.y);
  return Math.abs(distance - HANDLE.radius) <= thickness / 2;
}

/** Colour and opacity of the mark at one point, or null outside it. */
function markAt(x, y, cut) {
  if (insideHandle(x, y, cut.handle)) return { colour: BLOCKS[3], alpha: 1 };
  if (!insideRoundedRect(x, y, CUP.left, CUP.top, CUP.right, CUP.bottom, 0, CUP.corner)) return null;

  const width = (CUP.right - CUP.left - 3 * cut.gap) / 4;
  const index = Math.min(3, Math.floor((x - CUP.left) / (width + cut.gap)));
  const left = CUP.left + index * (width + cut.gap);
  // The cup's own outline rounds the bottom, so a block only rounds its top.
  const fillTop = CUP.bottom - (CUP.bottom - CUP.top) * FILL[index];
  if (insideRoundedRect(x, y, left, fillTop, left + width, CUP.bottom, BLOCK_CORNER, 0)) {
    return { colour: BLOCKS[index], alpha: 1 };
  }
  if (insideRoundedRect(x, y, left, CUP.top, left + width, CUP.bottom, BLOCK_CORNER, 0)) {
    return { colour: WHITE, alpha: cut.empty };
  }
  return null;
}

/**
 * @param {number} size
 * @param {{
 *   zoom?: number,
 *   background?: number[] | null,
 *   cut?: { gap: number, handle: number, empty: number },
 *   tint?: number[],
 *   corner?: number,
 *   solid?: boolean,
 * }} options `tint` draws the mark in one colour; `corner` rounds the background,
 *   as a share of the size. `solid` mixes the empty blocks with the ink instead of
 *   leaving them see-through: Expo's splash resizer turns faint white into black.
 */
function render(size, { zoom = 1, background = null, cut = REGULAR, tint, corner = 0, solid = false } = {}) {
  const scale = (size / DESIGN) * zoom;
  const pixels = Buffer.alloc(size * size * 4);
  const samples = size < 100 ? 8 : 4;
  const total = samples * samples;
  const emptyBlock = INK.map((channel) => channel + (255 - channel) * cut.empty);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;

      for (let sy = 0; sy < samples; sy += 1) {
        for (let sx = 0; sx < samples; sx += 1) {
          const px = x + (sx + 0.5) / samples;
          const py = y + (sy + 0.5) / samples;
          let mark = markAt((px - size / 2) / scale + CENTER.x, (py - size / 2) / scale + CENTER.y, cut);
          if (solid && mark && mark.alpha < 1) mark = { colour: emptyBlock, alpha: 1 };
          const back =
            background && insideRoundedRect(px, py, 0, 0, size, size, corner * size, corner * size) ? 1 : 0;

          const over = mark ? mark.alpha : 0;
          const under = back * (1 - over);
          const colour = mark ? (tint ?? mark.colour) : WHITE;
          r += colour[0] * over + (back ? background[0] * under : 0);
          g += colour[1] * over + (back ? background[1] * under : 0);
          b += colour[2] * over + (back ? background[2] * under : 0);
          a += over + under;
        }
      }

      if (a > 0) {
        const index = (y * size + x) * 4;
        pixels[index] = Math.round(r / a);
        pixels[index + 1] = Math.round(g / a);
        pixels[index + 2] = Math.round(b / a);
        pixels[index + 3] = Math.round((a / total) * 255);
      }
    }
  }

  return encodePng(size, size, pixels);
}

function write(name, size, options) {
  const target = path.join(__dirname, '..', 'assets', 'images', name);
  fs.writeFileSync(target, render(size, options));
  console.log(`wrote assets/images/${name} (${size}x${size})`);
}

write('icon.png', 1024, { background: INK, zoom: 1.35 });
// At zoom 1 the mark stays inside the 66 of 108 dp that every launcher mask keeps.
write('android-icon-foreground.png', 1024, { solid: true });
write('android-icon-monochrome.png', 1024, { tint: WHITE, cut: { ...REGULAR, empty: 0.32 } });
write('splash-icon.png', 512, { zoom: 1.35, solid: true });
write('favicon.png', 64, { background: INK, zoom: 1.5, cut: SMALL, corner: 0.22 });
