import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { deflateSync } from "node:zlib";

const outputDirectory = resolve("public");
const polygon = [
  [21, 18], [45, 18], [45, 24], [28, 24], [28, 30], [43, 30],
  [43, 36], [28, 36], [28, 42], [45, 42], [45, 48], [21, 48],
];

function insidePolygon(x, y) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const crosses = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

function colorAt(x, y) {
  const nearestX = Math.max(16, Math.min(48, x));
  const nearestY = Math.max(16, Math.min(48, y));
  const roundedBackground = (x - nearestX) ** 2 + (y - nearestY) ** 2 <= 16 ** 2;
  if (!roundedBackground) return [0, 0, 0, 0];

  if ((x - 32) ** 2 + (y - 32) ** 2 <= 22 ** 2) {
    return insidePolygon(x, y) ? [255, 255, 255, 255] : [200, 117, 85, 255];
  }
  return [22, 56, 45, 255];
}

const crcTable = Array.from({ length: 256 }, (_, value) => {
  let crc = value;
  for (let bit = 0; bit < 8; bit++) crc = (crc & 1) ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  return crc >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, "ascii");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, checksum]);
}

function renderPng(size) {
  const supersampling = 4;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  let offset = 0;

  for (let y = 0; y < size; y++) {
    raw[offset++] = 0;
    for (let x = 0; x < size; x++) {
      const sums = [0, 0, 0, 0];
      for (let sy = 0; sy < supersampling; sy++) {
        for (let sx = 0; sx < supersampling; sx++) {
          const color = colorAt(((x + (sx + 0.5) / supersampling) * 64) / size, ((y + (sy + 0.5) / supersampling) * 64) / size);
          color.forEach((channel, index) => { sums[index] += channel; });
        }
      }
      for (const sum of sums) raw[offset++] = Math.round(sum / (supersampling ** 2));
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([pngSignature, chunk("IHDR", header), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

writeFileSync(resolve(outputDirectory, "favicon-32.png"), renderPng(32));
writeFileSync(resolve(outputDirectory, "apple-touch-icon.png"), renderPng(180));
