import type { jsPDF } from 'jspdf';

/** Draws the company logo inside a size x size box, keeping its proportions. Returns the width used. */
export function drawLogo(doc: jsPDF, dataUrl: string | undefined, x: number, y: number, size: number): number {
  if (!dataUrl) return 0;
  try {
    const p = doc.getImageProperties(dataUrl);
    const scale = size / Math.max(p.width, p.height);
    doc.addImage(dataUrl, p.fileType, x, y, p.width * scale, p.height * scale);
    return p.width * scale;
  } catch {
    return 0; // unsupported image: print without logo
  }
}
