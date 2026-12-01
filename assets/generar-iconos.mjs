// Genera las imágenes fuente del ícono y la pantalla de inicio de la app nativa de Marea.
//
//   node assets/generar-iconos.mjs        → escribe los PNG fuente en assets/ (y los de la tienda)
//   node assets/generar-iconos.mjs --tienda → solo las imágenes de la ficha de Google Play:
//                                           play-icon-512.png (ícono 512 × 512) y
//                                           play-feature-1024x500.png (gráfico de funciones)
//   npm run assets                        → además genera todos los tamaños para iOS y Android
//                                           (npx @capacitor/assets generate) y luego corre
//                                           este script con --despues para los retoques finales.
//
// Diseño: identidad «Ola» (M de olas en blanco y segunda ola en durazno) sobre el color Pacífico.
import sharp from "sharp";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
// Nombre «Marea» en Fraunces convertido a trazos (assets/marca/): no depende de las fuentes instaladas.
const WORDMARK = readFileSync(join(DIR, "marca/wordmark-path.txt"), "utf8").trim();
const RAIZ = join(DIR, "..");
export const MARCA = "#0D6B67";
export const FONDO = "#F7F3EC";

// Símbolo «Ola»: la M de Marea hecha de olas (trazo de arriba) y una segunda ola, la respiración.
// Trazos en una caja de 100 × 100 (centro visual en 50, 51).
export const OLA = "M13 59C17.34 51.11 22 23 34 23C45 23 39 43 50 43C61 43 58 23 70 23C81 23 82.9 49.88 87 59";
export const RESPIRA = "M13 79C17.69 75.25 25 65 34 65C42 65 42.5 74 50 74C57.5 74 61 65 70 65C78 65 82.54 74.99 87 79";
export const DURAZNO = "#F6BFA3"; // segunda ola sobre el color de marca
export const AMANECER = "#D9694A"; // segunda ola sobre fondos claros

/**
 * El símbolo en un lienzo de 1024 × 1024, centrado. `escala` 1 = 7.2 px por unidad: el dibujo cabe en un
 * círculo del 72 % del lienzo (área segura de los íconos adaptables de Android tras el recorte de 16.7 %).
 */
export function logo(ola, respira = DURAZNO, escala = 1) {
  const k = 7.2 * escala;
  return `
    <g transform="translate(512 512) scale(${k}) translate(-50 -51)" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${OLA}" stroke="${ola}" stroke-width="9.5"/>
      <path d="${RESPIRA}" stroke="${respira}" stroke-width="8"/>
    </g>`;
}

const svg = (size, body, fondo) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
      (fondo ? `<rect width="${size}" height="${size}" fill="${fondo}"/>` : "") +
      body +
      `</svg>`,
  );

/** `opaco`: sin canal alfa (App Store rechaza íconos con transparencia). */
async function png(nombre, buffer, opaco = true) {
  const img = sharp(buffer);
  await (opaco ? img.removeAlpha() : img).png({ compressionLevel: 9 }).toFile(join(DIR, nombre));
  console.log("✓", nombre);
}

/**
 * Retoques después de @capacitor/assets (que reescribe estos archivos):
 *  - capa monocromática del ícono adaptable (íconos temáticos de Android 13+);
 *  - borra las imágenes de ejemplo de la plantilla de Capacitor en Splash.imageset.
 */
function despues() {
  for (const nombre of ["ic_launcher.xml", "ic_launcher_round.xml"]) {
    const f = join(RAIZ, "android/app/src/main/res/mipmap-anydpi-v26", nombre);
    if (!existsSync(f)) continue;
    const xml = readFileSync(f, "utf8");
    if (xml.includes("<monochrome>")) continue;
    writeFileSync(
      f,
      xml.replace(
        "</adaptive-icon>",
        `    <monochrome>\n        <inset android:drawable="@drawable/ic_launcher_monochrome" android:inset="16.7%" />\n    </monochrome>\n</adaptive-icon>`,
      ),
    );
    console.log("✓ monocromático en", nombre);
  }
  const splash = join(RAIZ, "ios/App/App/Assets.xcassets/Splash.imageset");
  if (existsSync(splash)) {
    for (const f of readdirSync(splash)) if (f.startsWith("splash-2732x2732")) rmSync(join(splash, f));
  }
}

/**
 * Imágenes de la ficha de Google Play (las pide Play Console; no van dentro de la app):
 *  - play-icon-512.png: el mismo ícono de la app reducido a 512 × 512, PNG sin transparencia.
 *  - play-feature-1024x500.png: gráfico de funciones obligatorio (1024 × 500, sin transparencia).
 */
async function tienda() {
  const fuente = join(DIR, "icon-only.png");
  const icono = existsSync(fuente) ? readFileSync(fuente) : svg(1024, logo("#fff"), MARCA);
  await sharp(icono)
    .resize(512, 512, { fit: "cover" })
    .flatten({ background: MARCA })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(join(DIR, "play-icon-512.png"));
  console.log("✓ play-icon-512.png");

  // Olas suaves de fondo, el logotipo a la izquierda y el nombre con una frase corta.
  // Todo lo importante queda lejos de las orillas (Google puede recortarlas o poner el botón de video encima).
  const olas = [0, 1, 2]
    .map((i) => {
      const y = 380 + i * 42;
      return `<path d="M-40 ${y} q64 -30 128 0 t128 0 t128 0 t128 0 t128 0 t128 0 t128 0 t128 0 t128 0" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-opacity="${0.1 - i * 0.025}"/>`;
    })
    .join("");
  const texto = (y, size, weight, contenido, opacidad = 1) =>
    `<text x="408" y="${y}" font-family="Inter, 'Helvetica Neue', Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="#fff" fill-opacity="${opacidad}">${contenido}</text>`;
  const feature = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">` +
      `<rect width="1024" height="500" fill="${MARCA}"/>` +
      olas +
      `<g transform="translate(214 236) scale(0.42) translate(-512 -512)">${logo("#fff")}</g>` +
      `<path transform="translate(404 222) scale(1.32)" fill="#fff" d="${WORDMARK}"/>` +
      texto(286, 36, 500, "Reserva tus clases de yoga", 0.95) +
      texto(336, 26, 400, "Horario · Paquetes · Check-in con tu código", 0.8) +
      `</svg>`,
  );
  await sharp(feature).removeAlpha().png({ compressionLevel: 9 }).toFile(join(DIR, "play-feature-1024x500.png"));
  console.log("✓ play-feature-1024x500.png");
}

/** Íconos de la web: PWA (192, 512 y "maskable" con margen) y los que Next.js sirve como favicon. */
async function web() {
  const pub = join(RAIZ, "public");
  if (!existsSync(pub)) mkdirSync(pub);
  const icono = svg(1024, logo("#fff"), MARCA);
  for (const [nombre, size] of [["icon-192.png", 192], ["icon-512.png", 512]]) {
    await sharp(icono).resize(size, size).removeAlpha().png({ compressionLevel: 9 }).toFile(join(pub, nombre));
    console.log("✓ public/" + nombre);
  }
  // "maskable": el sistema puede recortar hasta un círculo del 80 %, así que el símbolo va más chico.
  await sharp(svg(1024, logo("#fff", DURAZNO, 0.8), MARCA)).resize(512, 512).removeAlpha().png().toFile(join(pub, "icon-maskable-512.png"));
  console.log("✓ public/icon-maskable-512.png");
  // Next.js: src/app/icon.png (pestaña) y apple-icon.png (pantalla de inicio de iPhone desde Safari).
  await sharp(icono).resize(512, 512).removeAlpha().png().toFile(join(RAIZ, "src/app/icon.png"));
  await sharp(icono).resize(180, 180).removeAlpha().png().toFile(join(RAIZ, "src/app/apple-icon.png"));
  console.log("✓ src/app/icon.png y apple-icon.png");
}

if (process.argv.includes("--despues")) {
  despues();
  process.exit(0);
}

if (process.argv.includes("--tienda")) {
  await tienda();
  process.exit(0);
}

// iOS (y ícono completo de Android): fondo de marca a sangre, sin transparencia (Apple la rechaza).
await png("icon-only.png", svg(1024, logo("#fff"), MARCA));
// Android adaptable: primer plano transparente + fondo liso. @capacitor/assets ya los reduce al área
// visible (inset de 16.7 %), así que el logotipo va a la misma escala que en iOS.
await png("icon-foreground.png", svg(1024, logo("#fff")), false);
await png("icon-background.png", svg(1024, "", MARCA));
// Pantalla de inicio: logotipo en color de marca sobre el fondo de la app (2732 × 2732).
await png("splash.png", svg(2732, `<g transform="translate(1366 1366) scale(1.3) translate(-512 -512)">${logo(MARCA, AMANECER)}</g>`, FONDO));
// La app solo tiene tema claro: en modo oscuro se usa la misma pantalla de inicio.
await png("splash-dark.png", svg(2732, `<g transform="translate(1366 1366) scale(1.3) translate(-512 -512)">${logo(MARCA, AMANECER)}</g>`, FONDO));
// Íconos de la web (PWA y pestaña del navegador): public/ y src/app/icon.png / apple-icon.png.
await web();
// Imágenes de la ficha de Google Play (a partir del ícono recién generado).
await tienda();
