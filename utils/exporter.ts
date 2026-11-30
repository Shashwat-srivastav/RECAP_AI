import { toPng, getFontEmbedCSS } from 'html-to-image';

/**
 * Export the rendered recap as PNG slides / ZIP / PDF.
 *
 * Fixes over the old inline version:
 * - Saves via an <a> attached to the DOM and revokes the blob URL only after
 *   the browser has started the download (revoking immediately could cancel it).
 * - PDF is produced as a Blob and saved the same way (no reliance on jsPDF.save).
 * - Fonts are embedded once (Google Fonts link has crossorigin) and reused.
 * - On phones, files can go straight to the native share sheet (Photos / Instagram).
 */

export const SLIDE_W = 380;
export const SLIDE_H = 650;
const PIXEL_RATIO = 1080 / SLIDE_W; // ≈2.84 → 1080px-wide slides, Instagram's native width

// html-to-image only embeds the fonts the given node actually uses, so the
// embed CSS must be computed per theme. Cache by the set of font families in
// use: switching themes then gets its own fonts instead of the first theme's.
const fontCache = new Map<string, Promise<string>>();
const fontCss = (node: HTMLElement) => {
  const families = new Set<string>();
  node.querySelectorAll<HTMLElement>('*').forEach(el => families.add(getComputedStyle(el).fontFamily));
  const key = [...families].sort().join('|');
  if (!fontCache.has(key)) fontCache.set(key, getFontEmbedCSS(node).catch(() => ''));
  return fontCache.get(key)!;
};

export type Progress = (done: number, total: number) => void;

/** Render each `.slide` inside root to a PNG data URL (one per slide). */
export const renderSlides = async (root: HTMLElement, onProgress?: Progress): Promise<string[]> => {
  await document.fonts.ready;
  const fontEmbedCSS = await fontCss(root);
  const slides = Array.from(root.querySelectorAll<HTMLElement>('.slide'));
  const out: string[] = [];
  for (let i = 0; i < slides.length; i++) {
    onProgress?.(i, slides.length);
    out.push(await toPng(slides[i], {
      pixelRatio: PIXEL_RATIO,
      fontEmbedCSS,
      // Slides are a fixed size; don't let outer shadows/margins enlarge the image.
      width: SLIDE_W,
      height: SLIDE_H,
      style: { margin: '0', boxShadow: 'none', transform: 'none' },
    }));
    // Let the UI repaint the progress between slides.
    await new Promise(r => setTimeout(r, 0));
  }
  onProgress?.(slides.length, slides.length);
  return out;
};

/** Render a whole (non-carousel) page to one PNG. */
export const renderPage = async (root: HTMLElement): Promise<string> => {
  await document.fonts.ready;
  const fontEmbedCSS = await fontCss(root);
  return toPng(root, { pixelRatio: 2, fontEmbedCSS, backgroundColor: '#ffffff' });
};

export const dataUrlToBlob = async (dataUrl: string) => (await fetch(dataUrl)).blob();

export const saveBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  // Give the browser time to start the download before cleaning up.
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 30_000);
};

/* ------------------------------------------------------------------ */
/* Output formats                                                      */
/* ------------------------------------------------------------------ */

/**
 * post     = 1080x1350 (4:5)  – the tallest ratio Instagram's feed shows uncropped
 * story    = 1080x1920 (9:16) – Stories / Reels
 * original = the slide as rendered (1080 wide, 380:650)
 */
export type ExportFormat = 'post' | 'story' | 'original';

export const FORMAT_SIZE: Record<Exclude<ExportFormat, 'original'>, { w: number; h: number }> = {
  post: { w: 1080, h: 1350 },
  story: { w: 1080, h: 1920 },
};

const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error('Could not load rendered slide'));
  img.src = src;
});

/**
 * Average colour of a ring of samples just inside the slide's edges.
 * The ring sits ~4% in, so thin slide borders don't turn the backdrop black.
 */
const sampleEdgeColor = (img: HTMLImageElement) => {
  const S = 64;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, S, S);
  const { data } = ctx.getImageData(0, 0, S, S);
  const inset = 3, far = S - 1 - inset;
  const pts: [number, number][] = [];
  for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) {
    const v = Math.round(inset + t * (far - inset));
    pts.push([v, inset], [v, far], [inset, v], [far, v]);
  }
  let r = 0, g = 0, b = 0, n = 0;
  for (const [x, y] of pts) {
    const i = (y * S + x) * 4;
    if (data[i + 3] < 16) continue; // transparent pixel – ignore
    r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
  }
  if (!n) return { r: 17, g: 17, b: 17 };
  return { r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n) };
};

/**
 * Place one rendered slide on a canvas of the chosen format: scaled to fit
 * (never cropped), centred, with an edge-matched backdrop, a faint vignette
 * and a soft shadow under the slide. 'original' returns the input unchanged.
 */
export const frameImage = async (dataUrl: string, format: ExportFormat): Promise<string> => {
  if (format === 'original') return dataUrl;
  const { w: W, h: H } = FORMAT_SIZE[format];
  const img = await loadImage(dataUrl);
  // Already framed (e.g. framed once for preview, then zipped) – keep as is.
  if (img.naturalWidth === W && img.naturalHeight === H) return dataUrl;
  const scale = Math.min(W / img.naturalWidth, H / img.naturalHeight);
  const dw = Math.round(img.naturalWidth * scale);
  const dh = Math.round(img.naturalHeight * scale);
  const dx = Math.round((W - dw) / 2);
  const dy = Math.round((H - dh) / 2);

  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const { r, g, b } = sampleEdgeColor(img);
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fillRect(0, 0, W, H);

  // Very subtle vignette so the backdrop reads as a frame, not a flat fill.
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) / 2);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  // Soft lift under the slide (only visible where there is a margin).
  if (dw < W || dh < H) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(dx, dy, dw, dh);
    ctx.restore();
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, dx, dy, dw, dh);
  return canvas.toDataURL('image/png');
};

/** Frame every slide; reports progress per slide. */
export const frameImages = async (images: string[], format: ExportFormat, onProgress?: Progress) => {
  if (format === 'original') return images;
  const out: string[] = [];
  for (let i = 0; i < images.length; i++) {
    onProgress?.(i, images.length);
    out.push(await frameImage(images[i], format));
    await new Promise(r => setTimeout(r, 0));
  }
  onProgress?.(images.length, images.length);
  return out;
};

type ZipOpts = { prefix?: string; format?: ExportFormat };

/**
 * Zip the slides as slide-01.png, slide-02.png…
 * Second argument may be the old prefix string or { prefix, format }.
 * Images are framed to `format` (default 'original' = unchanged).
 */
export const buildZip = async (images: string[], opts: string | ZipOpts = {}) => {
  const { prefix = 'slide', format = 'original' } = typeof opts === 'string' ? { prefix: opts } : opts;
  const framed = await frameImages(images, format);
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  framed.forEach((d, i) => zip.file(`${prefix}-${String(i + 1).padStart(2, '0')}.png`, d.split(',')[1], { base64: true }));
  return zip.generateAsync({ type: 'blob' });
};

/**
 * Carousel: one page per slide, page size = framed image size (px).
 * Single page: fit width to A4, split over pages if taller.
 */
export const buildPdf = async (images: string[], carousel: boolean, format: ExportFormat = 'original') => {
  const { jsPDF } = await import('jspdf');
  if (carousel) {
    const framed = await frameImages(images, format);
    // Page = framed image size, so each page is exactly one slide.
    const [w, h] = format === 'original' ? [SLIDE_W, SLIDE_H] : [FORMAT_SIZE[format].w, FORMAT_SIZE[format].h];
    const pdf = new jsPDF({ orientation: w > h ? 'landscape' : 'portrait', unit: 'px', format: [w, h], hotfixes: ['px_scaling'] });
    framed.forEach((d, i) => {
      if (i > 0) pdf.addPage([w, h], 'portrait');
      pdf.addImage(d, 'PNG', 0, 0, w, h, undefined, 'FAST');
    });
    return pdf.output('blob');
  }
  // Single page: fit width to A4, add pages if the image is taller than one sheet.
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const props = pdf.getImageProperties(images[0]);
  const imgH = (props.height * pageW) / props.width;
  let y = 0;
  while (y < imgH) {
    if (y > 0) pdf.addPage();
    pdf.addImage(images[0], 'PNG', 0, -y, pageW, imgH, undefined, 'FAST');
    y += pageH;
  }
  return pdf.output('blob');
};

/** True when the device can share image files to apps (Instagram, Photos). */
export const canShareFiles = () => {
  try {
    const f = new File([new Blob()], 'x.png', { type: 'image/png' });
    return typeof navigator !== 'undefined' && !!navigator.canShare && navigator.canShare({ files: [f] });
  } catch { return false; }
};

export const shareImages = async (images: string[], title: string, format: ExportFormat = 'original') => {
  const framed = await frameImages(images, format);
  const files = await Promise.all(framed.map(async (d, i) =>
    new File([await dataUrlToBlob(d)], `slide-${String(i + 1).padStart(2, '0')}.png`, { type: 'image/png' })));
  await navigator.share({ files, title });
};
