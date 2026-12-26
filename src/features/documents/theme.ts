/** One look for every printed document: colours, header, footer, signatures. */
import type { jsPDF } from 'jspdf';
import type { CompanySettings } from '@/types';
import { drawLogo } from './logo';

export type RGB = [number, number, number];
export const INK: RGB = [28, 28, 26];
export const MUTED: RGB = [120, 113, 108];
export const LINE: RGB = [214, 211, 209];
export const SOFT: RGB = [247, 246, 242];
export const ACCENT: RGB = [196, 90, 42];
export const ACCENT_SOFT: RGB = [251, 241, 236];
export const MARGIN = 12;

export function write(doc: jsPDF, value: string, x: number, y: number, o: { size?: number; bold?: boolean; color?: RGB; align?: 'left' | 'center' | 'right' } = {}) {
  doc.setFont('helvetica', o.bold ? 'bold' : 'normal');
  doc.setFontSize(o.size ?? 9);
  doc.setTextColor(...(o.color ?? INK));
  doc.text(value, x, y, { align: o.align ?? 'left' });
}

/** Text cut to one line that fits in maxW at the current font. */
export function fit(doc: jsPDF, value: string, maxW: number): string {
  return doc.splitTextToSize(value, maxW)[0] ?? '';
}

export function card(doc: jsPDF, x: number, y: number, w: number, h: number, fill: RGB = SOFT, r = 2.5) {
  doc.setFillColor(...fill);
  doc.roundedRect(x, y, w, h, r, r, 'F');
}

function companyLines(s?: CompanySettings) {
  return {
    name: (s?.companyName || "URUGANDA RW'AMAVUTA").toUpperCase(),
    contact: [s?.address, s?.phone && `Tél : ${s.phone}`].filter(Boolean).join('  ·  '),
    tax: [s?.nif && `NIF: ${s.nif}`, s?.rc && `RC: ${s.rc}`].filter(Boolean).join('  ·  '),
  };
}

/** Brand block: logo, company name and contacts. Fits in w x 16mm. */
export function drawBrand(doc: jsPDF, s: CompanySettings | undefined, x: number, y: number, w: number) {
  const c = companyLines(s);
  let logoW = drawLogo(doc, s?.logoDataUrl, x, y, 14);
  if (!logoW) {
    logoW = 14;
    card(doc, x, y, 14, 14, INK, 3);
    write(doc, c.name.charAt(0), x + 7, y + 9.5, { size: 16, bold: true, color: [255, 255, 255], align: 'center' });
  }
  const tx = x + logoW + 3.5;
  const tw = w - logoW - 3.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  write(doc, fit(doc, c.name, tw), tx, y + 4.5, { size: 11.5, bold: true });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  write(doc, fit(doc, c.contact, tw), tx, y + 9, { size: 8, color: MUTED });
  write(doc, fit(doc, c.tax, tw), tx, y + 13, { size: 8, color: MUTED });
}

/** Full page header. Returns the y where the content starts. */
export function drawHeader(doc: jsPDF, s: CompanySettings | undefined, title: string, number: string): number {
  const pageW = doc.internal.pageSize.getWidth();
  doc.setFillColor(...ACCENT);
  doc.rect(MARGIN, 5, pageW - MARGIN * 2, 1.4, 'F');
  drawBrand(doc, s, MARGIN, 10, pageW / 2);

  const w = 62;
  const x = pageW - MARGIN - w;
  card(doc, x, 9, w, 17);
  write(doc, 'Numéro', x + 4, 15, { size: 8, color: MUTED });
  write(doc, number, x + w - 4, 15, { size: 10, bold: true, align: 'right' });
  write(doc, 'Date', x + 4, 22, { size: 8, color: MUTED });
  write(doc, '..... / ..... / ........', x + w - 4, 22, { size: 8, color: MUTED, align: 'right' });

  write(doc, title, MARGIN, 37, { size: 17, bold: true });
  doc.setFillColor(...ACCENT);
  doc.rect(MARGIN, 40, 16, 1.2, 'F');
  return 46;
}

export const SIGNATURE_HEIGHT = 24;

export function drawSignatures(doc: jsPDF, labels: string[], y: number) {
  const gap = 5;
  const w = (doc.internal.pageSize.getWidth() - MARGIN * 2 - gap * (labels.length - 1)) / labels.length;
  labels.forEach((label, i) => {
    const x = MARGIN + i * (w + gap);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, y, w, SIGNATURE_HEIGHT, 2.5, 2.5, 'S');
    write(doc, label, x + 4, y + 6, { size: 8.5, bold: true });
    write(doc, 'Signature / Cachet', x + 4, y + SIGNATURE_HEIGHT - 3.5, { size: 7, color: MUTED });
  });
}

export function addPageFooters(doc: jsPDF, s?: CompanySettings) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    write(doc, s?.footerNote || 'PalmAgri Manager', MARGIN, pageH - 5, { size: 7, color: MUTED });
    write(doc, `Page ${i} / ${total}`, pageW - MARGIN, pageH - 5, { size: 7, color: MUTED, align: 'right' });
  }
}
