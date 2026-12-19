import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const TARGET_WIDTH = 1200;
export const TARGET_HEIGHT = 630;
export const DEFAULT_QUALITY = 82;
export const DEFAULT_GRAVITY = "center";
export const DEFAULT_OUTPUT = resolve(import.meta.dirname, "../public/images/destination-og.webp");

const VALID_GRAVITIES = new Set([
  "center",
  "north",
  "south",
  "east",
  "west",
  "northwest",
  "northeast",
  "southwest",
  "southeast",
]);

const USAGE = `Uso:
  node scripts/generate-og.mjs <immagine-sorgente> [opzioni]
  pnpm --filter @workspace/affiliate-landing-template run generate-og -- <immagine-sorgente> [opzioni]

Genera l'anteprima Open Graph in formato WebP ${TARGET_WIDTH}x${TARGET_HEIGHT} a partire da una foto locale,
applicando ritaglio centrato (cover), orientamento EXIF, spazio colore sRGB e rimozione metadati.

Opzioni:
  -o, --output <percorso>   File WebP di destinazione (predefinito: public/images/destination-og.webp)
  -q, --quality <1-100>     Qualità WebP (predefinita: ${DEFAULT_QUALITY})
  -g, --gravity <valore>    Punto di ritaglio: center, north, south, east, west, northwest, northeast, southwest, southeast
  -h, --help                Mostra questo messaggio
`;

export function readWebpDimensions(filePath) {
  const buf = readFileSync(filePath);
  if (buf.length < 30) {
    throw new Error(`File WebP troppo corto (${buf.length} byte): ${filePath}`);
  }
  if (buf.toString("ascii", 0, 4) !== "RIFF") {
    throw new Error(`Intestazione RIFF mancante in ${filePath}`);
  }
  if (buf.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error(`Firma WEBP mancante in ${filePath}`);
  }
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height, format: "webp", chunk, bytes: buf.length };
  }
  if (chunk === "VP8 ") {
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    return { width, height, format: "webp", chunk, bytes: buf.length };
  }
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    return { width, height, format: "webp", chunk, bytes: buf.length };
  }
  throw new Error(`Chunk WebP non riconosciuto (${chunk}) in ${filePath}`);
}

export function validateOgWebp(filePath) {
  if (!existsSync(filePath)) {
    throw new Error(`File di output non trovato: ${filePath}`);
  }
  const info = readWebpDimensions(filePath);
  if (info.width !== TARGET_WIDTH || info.height !== TARGET_HEIGHT) {
    throw new Error(
      `Dimensioni output non valide: atteso ${TARGET_WIDTH}x${TARGET_HEIGHT}, ottenuto ${info.width}x${info.height}`,
    );
  }
  return info;
}

function commandExists(cmd) {
  try {
    execFileSync(cmd, ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function ffmpegCropExpr(gravity) {
  const x = gravity.includes("west")
    ? "0"
    : gravity.includes("east")
      ? `iw-${TARGET_WIDTH}`
      : `(iw-${TARGET_WIDTH})/2`;
  const y = gravity.includes("north")
    ? "0"
    : gravity.includes("south")
      ? `ih-${TARGET_HEIGHT}`
      : `(ih-${TARGET_HEIGHT})/2`;
  return `scale=${TARGET_WIDTH}:${TARGET_HEIGHT}:force_original_aspect_ratio=increase,crop=${TARGET_WIDTH}:${TARGET_HEIGHT}:${x}:${y}`;
}

function convertToOgWebp(inputPath, tempOutputPath, { quality, gravity }) {
  const magickArgs = [
    `${inputPath}[0]`,
    "-auto-orient",
    "-colorspace",
    "sRGB",
    "-resize",
    `${TARGET_WIDTH}x${TARGET_HEIGHT}^`,
    "-gravity",
    gravity,
    "-extent",
    `${TARGET_WIDTH}x${TARGET_HEIGHT}`,
    "-strip",
    "-quality",
    String(quality),
    "-define",
    "webp:method=6",
    `webp:${tempOutputPath}`,
  ];

  if (commandExists("magick")) {
    execFileSync("magick", magickArgs, { stdio: ["ignore", "ignore", "pipe"] });
    return "magick";
  }

  if (commandExists("convert")) {
    execFileSync("convert", magickArgs, { stdio: ["ignore", "ignore", "pipe"] });
    return "convert";
  }

  if (commandExists("ffmpeg")) {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        inputPath,
        "-frames:v",
        "1",
        "-vf",
        ffmpegCropExpr(gravity),
        "-c:v",
        "libwebp",
        "-quality",
        String(quality),
        tempOutputPath,
      ],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
    return "ffmpeg";
  }

  throw new Error(
    "Nessuno strumento di conversione trovato: installa ImageMagick (magick/convert) oppure ffmpeg con supporto libwebp.",
  );
}

function resolveInputPath(rawPath) {
  if (/^https?:\/\//i.test(rawPath)) {
    throw new Error(
      "Sono accettati solo file locali. Scarica o salva prima una fotografia autorizzata in locale.",
    );
  }
  if (isAbsolute(rawPath)) {
    return rawPath;
  }
  const fromCwd = resolve(process.cwd(), rawPath);
  if (existsSync(fromCwd)) {
    return fromCwd;
  }
  if (process.env.INIT_CWD) {
    const fromInitCwd = resolve(process.env.INIT_CWD, rawPath);
    if (existsSync(fromInitCwd)) {
      return fromInitCwd;
    }
  }
  return fromCwd;
}

function resolveOutputPath(rawPath) {
  if (!rawPath) {
    return DEFAULT_OUTPUT;
  }
  if (isAbsolute(rawPath)) {
    return rawPath;
  }
  const baseDir = process.env.INIT_CWD || process.cwd();
  return resolve(baseDir, rawPath);
}

export function generateOgImage(
  sourcePath,
  { outputPath = DEFAULT_OUTPUT, quality = DEFAULT_QUALITY, gravity = DEFAULT_GRAVITY } = {},
) {
  if (!sourcePath || typeof sourcePath !== "string") {
    throw new Error("Percorso immagine sorgente mancante.");
  }

  if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
    throw new Error(`La qualità deve essere un numero intero tra 1 e 100 (ricevuto: ${quality}).`);
  }

  const normalizedGravity = String(gravity).toLowerCase();
  if (!VALID_GRAVITIES.has(normalizedGravity)) {
    throw new Error(
      `Valore gravity non valido (${gravity}). Valori ammessi: ${[...VALID_GRAVITIES].join(", ")}.`,
    );
  }

  const resolvedInput = resolveInputPath(sourcePath);
  if (!existsSync(resolvedInput)) {
    throw new Error(`Immagine sorgente non trovata: ${resolvedInput}`);
  }
  const inputStat = statSync(resolvedInput);
  if (!inputStat.isFile()) {
    throw new Error(`Il percorso sorgente non è un file regolare: ${resolvedInput}`);
  }
  if (inputStat.size === 0) {
    throw new Error(`Il file sorgente è vuoto: ${resolvedInput}`);
  }

  const resolvedOutput = isAbsolute(outputPath) ? outputPath : resolve(outputPath);
  if (!resolvedOutput.toLowerCase().endsWith(".webp")) {
    throw new Error(`Il file di destinazione deve avere estensione .webp: ${resolvedOutput}`);
  }

  mkdirSync(dirname(resolvedOutput), { recursive: true });
  const tempOutput = `${resolvedOutput}.tmp-${process.pid}-${Date.now()}.webp`;

  try {
    const engine = convertToOgWebp(resolvedInput, tempOutput, {
      quality,
      gravity: normalizedGravity,
    });
    const metadata = validateOgWebp(tempOutput);
    renameSync(tempOutput, resolvedOutput);
    return {
      inputPath: resolvedInput,
      outputPath: resolvedOutput,
      engine,
      ...metadata,
    };
  } catch (error) {
    if (existsSync(tempOutput)) {
      rmSync(tempOutput, { force: true });
    }
    const stderr = error?.stderr ? String(error.stderr).trim() : "";
    if (stderr) {
      throw new Error(`Conversione fallita: ${stderr}`);
    }
    throw error;
  }
}

function parseArgs(argv) {
  const args = argv.filter((arg, index) => !(arg === "--" && index === 0));
  let sourcePath = null;
  let outputPath = null;
  let quality = DEFAULT_QUALITY;
  let gravity = DEFAULT_GRAVITY;
  let help = false;

  for (let i = 0; i < args.length; i += 1) {
    const token = args[i];
    if (token === "-h" || token === "--help") {
      help = true;
      continue;
    }
    if (token === "-o" || token === "--output") {
      const value = args[++i];
      if (!value) throw new Error(`Valore mancante per ${token}`);
      outputPath = value;
      continue;
    }
    if (token === "-q" || token === "--quality") {
      const value = args[++i];
      if (!value) throw new Error(`Valore mancante per ${token}`);
      quality = Number.parseInt(value, 10);
      if (Number.isNaN(quality)) throw new Error(`Qualità non numerica: ${value}`);
      continue;
    }
    if (token === "-g" || token === "--gravity") {
      const value = args[++i];
      if (!value) throw new Error(`Valore mancante per ${token}`);
      gravity = value;
      continue;
    }
    if (token.startsWith("-")) {
      throw new Error(`Opzione sconosciuta: ${token}`);
    }
    if (!sourcePath) {
      sourcePath = token;
    } else {
      throw new Error(`Argomento inatteso: ${token}`);
    }
  }

  return { sourcePath, outputPath, quality, gravity, help };
}

function main() {
  try {
    const parsed = parseArgs(process.argv.slice(2));
    if (parsed.help) {
      console.log(USAGE);
      return;
    }
    if (!parsed.sourcePath) {
      console.error("Errore: specifica il percorso dell'immagine sorgente.\n");
      console.error(USAGE);
      process.exitCode = 1;
      return;
    }

    const result = generateOgImage(parsed.sourcePath, {
      outputPath: resolveOutputPath(parsed.outputPath),
      quality: parsed.quality,
      gravity: parsed.gravity,
    });
    const kb = (result.bytes / 1024).toFixed(1);
    console.log(
      `Anteprima Open Graph generata: ${result.outputPath} (${result.width}x${result.height} WebP, ${kb} KB, motore: ${result.engine})`,
    );
  } catch (error) {
    console.error(`Errore: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
