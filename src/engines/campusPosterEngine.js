/**
 * Stealth Campus QR Poster Generator (Zero Dependencies)
 * ISO/IEC 18004 Byte Mode, Error Correction Level M (V1–V6) + Printable A4 Stealth SVG
 */
import { escapeXml, isSafeHttpUrl, sanitizeHubSlug } from "./securityGuards.js";

const QR_SPEC_M = [
  null,
  { size: 21, totalCodewords: 26, ecPerBlock: 10, blocks: [{ count: 1, data: 16 }], align: [] },
  { size: 25, totalCodewords: 44, ecPerBlock: 16, blocks: [{ count: 1, data: 28 }], align: [6, 18] },
  { size: 29, totalCodewords: 70, ecPerBlock: 26, blocks: [{ count: 1, data: 44 }], align: [6, 22] },
  { size: 33, totalCodewords: 100, ecPerBlock: 18, blocks: [{ count: 2, data: 32 }], align: [6, 26] },
  { size: 37, totalCodewords: 134, ecPerBlock: 24, blocks: [{ count: 2, data: 43 }], align: [6, 30] },
  { size: 41, totalCodewords: 172, ecPerBlock: 16, blocks: [{ count: 4, data: 27 }], align: [6, 34] }
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j += 1) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return Array.from(rem);
}

const FORMAT_BITS_M = [
  0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0
];

function applyMaskFn(maskId, r, c) {
  switch (maskId) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

export function encodeQrMatrix(text) {
  const bytes = Array.from(new TextEncoder().encode(String(text)));
  let version = -1;
  for (let v = 1; v < QR_SPEC_M.length; v += 1) {
    const totalDataCap = QR_SPEC_M[v].blocks.reduce((sum, b) => sum + b.count * b.data, 0);
    if (4 + 8 + bytes.length * 8 <= totalDataCap * 8) {
      version = v;
      break;
    }
  }
  if (version === -1) {
    throw new Error("QR URL exceeds supported Version 6 capacity (106 bytes)");
  }

  const spec = QR_SPEC_M[version];
  const totalDataBytes = spec.blocks.reduce((sum, b) => sum + b.count * b.data, 0);

  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = totalDataBytes * 8;
  const termLen = Math.min(4, maxBits - bits.length);
  pushBits(0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCodewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j += 1) val = (val << 1) | bits[i + j];
    dataCodewords.push(val);
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (dataCodewords.length < totalDataBytes) {
    dataCodewords.push(padBytes[padIdx % 2]);
    padIdx += 1;
  }

  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (const grp of spec.blocks) {
    for (let i = 0; i < grp.count; i += 1) {
      const slice = dataCodewords.slice(offset, offset + grp.data);
      offset += grp.data;
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeEc(slice, spec.ecPerBlock));
    }
  }

  const finalCodewords = [];
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i += 1) {
    for (const blk of dataBlocks) {
      if (i < blk.length) finalCodewords.push(blk[i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i += 1) {
    for (const ec of ecBlocks) finalCodewords.push(ec[i]);
  }

  const size = spec.size;
  const matrix = Array.from({ length: size }, () => new Uint8Array(size));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));

  const setModule = (r, c, dark) => {
    matrix[r][c] = dark ? 1 : 0;
    reserved[r][c] = 1;
  };

  const placeFinder = (top, left) => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const dark =
          inOuter &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setModule(rr, cc, dark);
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i += 1) {
    setModule(6, i, i % 2 === 0);
    setModule(i, 6, i % 2 === 0);
  }

  for (const r of spec.align) {
    for (const c of spec.align) {
      if (reserved[r][c]) continue;
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setModule(r + dr, c + dc, dark);
        }
      }
    }
  }

  for (let i = 0; i <= 8; i += 1) {
    if (!reserved[8][i]) reserved[8][i] = 1;
    if (!reserved[i][8]) reserved[i][8] = 1;
  }
  for (let i = size - 8; i < size; i += 1) {
    reserved[8][i] = 1;
    reserved[i][8] = 1;
  }
  setModule(size - 8, 8, true);

  const bitStream = [];
  for (const cw of finalCodewords) {
    for (let i = 7; i >= 0; i -= 1) bitStream.push((cw >>> i) & 1);
  }

  let bitIdx = 0;
  let upward = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < size; step += 1) {
      const row = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx += 1) {
        const c = col - dx;
        if (!reserved[row][c]) {
          matrix[row][c] = bitIdx < bitStream.length ? bitStream[bitIdx] : 0;
          bitIdx += 1;
        }
      }
    }
    upward = !upward;
  }

  const maskId = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!reserved[r][c] && applyMaskFn(maskId, r, c)) {
        matrix[r][c] ^= 1;
      }
    }
  }

  const fmt = FORMAT_BITS_M[maskId];
  const fBit = (idx) => (fmt >>> idx) & 1;
  const tlCoords = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
  ];
  for (let i = 0; i < 15; i += 1) {
    const [r, c] = tlCoords[i];
    matrix[r][c] = fBit(14 - i);
  }
  for (let i = 0; i < 7; i += 1) matrix[size - 1 - i][8] = fBit(i);
  for (let i = 0; i < 8; i += 1) matrix[8][size - 8 + i] = fBit(7 + i);

  return { version, size, matrix };
}

export function buildCampusHubUrl(baseUrl, hubSlug) {
  const safeBase = isSafeHttpUrl(baseUrl) ? baseUrl : "https://mindbridge.in";
  const cleanSlug = sanitizeHubSlug(hubSlug, "campus-hub");
  const u = new URL(safeBase);
  u.searchParams.set("hub", cleanSlug);
  return { url: u.toString(), hubSlug: cleanSlug };
}

export function renderStealthCampusPosterSvg({
  baseUrl = "https://mindbridge.in",
  hubSlug = "campus-library",
  headline = "Exam Focus, Sleep & 2 AM Reset Toolkit",
  subhead = "Free, 100% Anonymous, Works Offline · English / हिंदी / ಕನ್ನಡ",
  footerNote = "Scan privately — no login, no tracking. Verified 24x7 National Helpline: 14416 (Tele-MANAS)."
} = {}) {
  const { url, hubSlug: safeSlug } = buildCampusHubUrl(baseUrl, hubSlug);
  const { size, matrix } = encodeQrMatrix(url);

  const quiet = 4;
  const cell = 8;
  const qrPx = (size + quiet * 2) * cell;
  const posterW = 600;
  const posterH = 840;
  const qrX = Math.floor((posterW - qrPx) / 2);
  const qrY = 230;

  const rects = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (matrix[r][c]) {
        rects.push(
          `<rect x="${qrX + (c + quiet) * cell}" y="${qrY + (r + quiet) * cell}" width="${cell}" height="${cell}" fill="#0f172a"/>`
        );
      }
    }
  }

  return {
    url,
    hubSlug: safeSlug,
    qrSize: size,
    svg: [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${posterW} ${posterH}" width="${posterW}" height="${posterH}" role="img" aria-label="${escapeXml(headline)}">`,
      `<rect width="100%" height="100%" fill="#f8fafc"/>`,
      `<rect x="28" y="28" width="${posterW - 56}" height="${posterH - 56}" rx="20" fill="#ffffff" stroke="#0f766e" stroke-width="4"/>`,
      `<text x="300" y="96" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#0f766e" letter-spacing="2">CAMPUS WELLBEING &amp; FOCUS STATION</text>`,
      `<text x="300" y="146" text-anchor="middle" font-family="system-ui, sans-serif" font-size="24" font-weight="800" fill="#0f172a">${escapeXml(headline.slice(0, 48))}</text>`,
      `<text x="300" y="182" text-anchor="middle" font-family="system-ui, sans-serif" font-size="15" fill="#475569">${escapeXml(subhead.slice(0, 72))}</text>`,
      `<rect x="${qrX}" y="${qrY}" width="${qrPx}" height="${qrPx}" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>`,
      rects.join(""),
      `<text x="300" y="${qrY + qrPx + 42}" text-anchor="middle" font-family="monospace" font-size="14" fill="#334155">${escapeXml(url)}</text>`,
      `<text x="300" y="${qrY + qrPx + 84}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" fill="#475569">${escapeXml(footerNote.slice(0, 96))}</text>`,
      `<text x="300" y="782" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#64748b">Hub tag: ${escapeXml(safeSlug)} · k-anonymous analytics (k &gt;= 25)</text>`,
      `</svg>`
    ].join("\n")
  };
}
