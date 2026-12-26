import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { CompanySettings } from '@/types';
import { serial, type Doc, type RegisterDoc, type TicketDoc, type TicketField } from './definitions';
import {
  ACCENT, ACCENT_SOFT, INK, LINE, MARGIN, MUTED, SIGNATURE_HEIGHT, SOFT,
  addPageFooters, card, drawHeader, drawSignatures, fit, write,
} from './theme';
import { drawLogo } from './logo';

/** Tickets per A4 page, one under the other, each as wide as the page. */
export const PER_PAGE = 3;

export interface BuildOptions {
  year: string; // used in the serial numbers
  start: number; // first serial number
  settings?: CompanySettings;
  pages: number;
  carbon: boolean; // tickets: bound book with carbon paper
}

/** Serial numbers one print uses: one per ticket, one per register page. */
export function numbersUsed(def: Doc, o: Pick<BuildOptions, 'pages'>): number {
  return def.kind === 'ticket' ? o.pages * PER_PAGE : o.pages;
}

function dashed(doc: jsPDF, x1: number, y1: number, x2: number, y2: number) {
  doc.setDrawColor(...MUTED);
  doc.setLineWidth(0.2);
  doc.setLineDashPattern([1.6, 1.4], 0);
  doc.line(x1, y1, x2, y2);
  doc.setLineDashPattern([], 0);
}

/** Small scissors marking a cut line. */
function scissors(doc: jsPDF, x: number, y: number, vertical = false) {
  const p = (dx: number, dy: number): [number, number] => (vertical ? [x + dy, y + dx] : [x + dx, y + dy]);
  doc.setFillColor(255, 255, 255);
  const [bx, by] = p(-1.5, -2);
  doc.rect(bx, by, vertical ? 4 : 7, vertical ? 7 : 4, 'F');
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.3);
  doc.circle(...p(0, -1.1), 0.7, 'S');
  doc.circle(...p(0, 1.1), 0.7, 'S');
  doc.line(...p(0.6, -0.8), ...p(4.5, 0.9));
  doc.line(...p(0.6, 0.8), ...p(4.5, -0.9));
}

interface Box { x: number; y: number; w: number; h: number }

function drawTicket(doc: jsPDF, def: TicketDoc, o: BuildOptions, number: string, copy: string, box: Box) {
  const { x, y, w, h } = box;
  const s = o.settings;
  const inner = w - 8;
  const left = x + 4;

  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.3);
  doc.roundedRect(x, y, w, h, 3, 3, 'S');

  // header on one line: company, title, number and date
  const logoW = drawLogo(doc, s?.logoDataUrl, left, y + 2.5, 9.5);
  const nameX = left + (logoW ? logoW + 2.5 : 0);
  const nameW = w / 2 - 31 - (nameX - x); // stop before the title box
  const company = (s?.companyName || "URUGANDA RW'AMAVUTA").toUpperCase();
  let nameSize = 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(nameSize);
  while (nameSize > 7 && doc.getTextWidth(company) > nameW) doc.setFontSize(--nameSize);
  write(doc, fit(doc, company, nameW), nameX, y + 6.5, { size: nameSize, bold: true });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  const info = [s?.address, s?.phone && `Tél : ${s.phone}`, s?.nif && `NIF : ${s.nif}`, s?.rc && `RC : ${s.rc}`].filter(Boolean).join('  ·  ');
  write(doc, fit(doc, info, nameW), nameX, y + 10.5, { size: 6.5, color: MUTED });
  card(doc, x + w / 2 - 28, y + 3, 56, 8.5, INK, 2);
  write(doc, def.title, x + w / 2, y + 8.6, { size: 10, bold: true, color: [255, 255, 255], align: 'center' });
  write(doc, `N° ${number}`, x + w - 4, y + 6.5, { size: 11.5, bold: true, color: ACCENT, align: 'right' });
  write(doc, 'Date : ..... / ..... / ........', x + w - 4, y + 10.8, { size: 7, color: MUTED, align: 'right' });
  if (copy) write(doc, copy, x + w / 2, y + 14.3, { size: 5.5, color: MUTED, align: 'center' });
  doc.setDrawColor(...LINE);
  doc.line(left, y + 15.2, x + w - 4, y + 15.2);

  const signY = y + h - 3.5;
  const top = y + 17;
  const bottom = signY - 5.5;

  // A box to write in: small label on top, dotted line at the bottom.
  const box_ = (f: TicketField, bx: number, by: number, bw: number, bh: number) => {
    card(doc, bx, by, bw, bh - 1, f.highlight ? ACCENT_SOFT : SOFT, 1.5);
    write(doc, f.label.toUpperCase(), bx + 2, by + 3, { size: 5.8, bold: Boolean(f.highlight), color: f.highlight ? ACCENT : MUTED });
    doc.setDrawColor(...MUTED);
    doc.setLineWidth(0.15);
    doc.setLineDashPattern([0.4, 0.9], 0);
    doc.line(bx + 2, by + bh - 2.8, bx + bw - 2, by + bh - 2.8);
    doc.setLineDashPattern([], 0);
  };

  // Rows of boxes: four columns; a highlighted amount takes two, a long text takes the whole row.
  const pack = (fields: TicketField[]) => {
    const rows: { f: TicketField; span: number }[][] = [];
    let used = 4;
    for (const f of fields) {
      const span = f.highlight ? 2 : f.wide ? 4 : 1;
      if (used + span > 4) { rows.push([]); used = 0; }
      rows[rows.length - 1].push({ f, span });
      used += span;
    }
    return rows;
  };
  const drawRows = (rows: ReturnType<typeof pack>, ry: number, rh: number) => {
    rows.forEach((row, r) => {
      const spans = row.reduce((a, c) => a + c.span, 0);
      const free = inner - 2 * (row.length - 1);
      let cx = left;
      for (const c of row) {
        const cw = (free * c.span) / spans;
        box_(c.f, cx, ry + r * rh, cw, rh);
        cx += cw + 2;
      }
    });
  };

  if (!def.items.length) {
    const rows = pack(def.before);
    drawRows(rows, top, (bottom - top) / rows.length);
  } else {
    // names across the top, then the products on the left and the money on the right
    const rows = pack(def.before);
    const fieldH = 9;
    drawRows(rows, top, fieldH);
    const ty = top + rows.length * fieldH + 0.5;
    const side = def.after.filter((f) => !f.wide);
    const full = def.after.filter((f) => f.wide);
    const tableBottom = bottom - full.length * 13;
    const tw = side.length ? inner * 0.66 : inner;
    const widths = (def.quantitiesOnly ? [0.65, 0.35] : [0.43, 0.2, 0.17, 0.2]).map((f) => f * tw);
    const at = (i: number) => left + widths.slice(0, i).reduce((a, b) => a + b, 0);
    const lines = def.items.length + 1 + (def.quantitiesOnly ? 0 : 1); // heading and total
    const lh = (tableBottom - ty) / lines;
    const cell = (value: string, i: number, line: number, bold = false) =>
      write(doc, value, i === 0 ? at(i) + 2 : at(i) + widths[i] - 2, ty + line * lh + lh / 2 + 1, { size: 7.5, bold, align: i === 0 ? 'left' : 'right' });

    card(doc, left, ty, tw, lh, SOFT, 1);
    ['Désignation', 'Quantité', 'Prix unit.', 'Montant'].slice(0, widths.length).forEach((v, i) => cell(v, i, 0, true));
    def.items.forEach((item, n) => {
      cell(item.label, 0, n + 1);
      cell(`............. ${item.unit}`, 1, n + 1);
      if (!def.quantitiesOnly) {
        cell('.....................', 2, n + 1); // unit price
        cell('..........................', 3, n + 1); // amount
      }
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.2);
      doc.line(left, ty + (n + 2) * lh, left + tw, ty + (n + 2) * lh);
    });
    if (!def.quantitiesOnly) {
      write(doc, 'TOTAL (BIF)', at(3) - 2, ty + (lines - 0.5) * lh + 1, { size: 7.5, bold: true, align: 'right' });
      card(doc, at(3), ty + (lines - 1) * lh + 0.5, widths[3], lh - 0.5, ACCENT_SOFT, 1);
      cell('..........................', 3, lines - 1);
    }

    // money column: each box under the other
    const bx = left + tw + 3;
    side.forEach((f, i) => box_(f, bx, ty + (i * (tableBottom - ty)) / side.length, inner - tw - 3, (tableBottom - ty) / side.length));
    full.forEach((f, i) => box_(f, left, tableBottom + 1 + i * 13, inner, 13));
  }

  if (def.note) write(doc, def.note, x + w / 2, signY, { size: 5, color: MUTED, align: 'center' });
  def.signatures.forEach((label, i) => {
    const sx = i === 0 ? left : x + w * 0.69;
    write(doc, label, sx, signY, { size: 7, bold: true, color: MUTED });
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.3);
    doc.line(sx + doc.getTextWidth(label) + 2, signY, sx + w * 0.3 - 4, signY);
  });
}

/** Cards to cut: full width, one under the other, with dashed cut lines. */
function buildCards(doc: jsPDF, def: TicketDoc, o: BuildOptions) {
  const pageW = doc.internal.pageSize.getWidth();
  const ch = doc.internal.pageSize.getHeight() / PER_PAGE;
  for (let i = 0; i < numbersUsed(def, o); i++) {
    const slot = i % PER_PAGE;
    if (i > 0 && slot === 0) doc.addPage();
    drawTicket(doc, def, o, serial(def.prefix, o.year, o.start + i), '', { x: 6, y: slot * ch + 3.5, w: pageW - 12, h: ch - 7 });
  }
  for (let p = 1; p <= doc.getNumberOfPages(); p++) {
    doc.setPage(p);
    for (let r = 1; r < PER_PAGE; r++) { dashed(doc, 0, r * ch, pageW, r * ch); scissors(doc, 1.5, r * ch); }
  }
}

/**
 * Carbon book: each original page is followed by its duplicate with the same numbers.
 * Staple on the left, slip carbon paper between the two, write once.
 */
function buildCarbonBook(doc: jsPDF, def: TicketDoc, o: BuildOptions) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const bind = 18;
  const perPage = PER_PAGE;
  const ch = pageH / perPage;
  const total = numbersUsed(def, o);
  for (let first = 0; first < total; first += perPage) {
    for (const original of [true, false]) {
      if (first > 0 || !original) doc.addPage();
      for (let slot = 0; slot < perPage && first + slot < total; slot++) {
        const box = { x: bind + 3, y: slot * ch + 3.5, w: pageW - bind - 7, h: ch - 7 };
        drawTicket(doc, def, o, serial(def.prefix, o.year, o.start + first + slot), original ? 'ORIGINAL — à remettre' : 'DUPLICATA — reste au carnet', box);
        if (slot > 0) dashed(doc, bind, slot * ch, pageW, slot * ch);
      }
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text('AGRAFER ICI', 8, pageH / 2 + 10, { angle: 90 });
      if (original) {
        dashed(doc, bind, 0, bind, pageH);
        scissors(doc, bind, 5, true);
      } else {
        doc.setDrawColor(...INK);
        doc.setLineWidth(0.4);
        doc.line(bind, 0, bind, pageH);
      }
    }
  }
}

function buildTickets(def: TicketDoc, o: BuildOptions): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  if (o.carbon) buildCarbonBook(doc, def, o);
  else buildCards(doc, def, o);
  return doc;
}

const ROW = 7.8;

function buildRegister(def: RegisterDoc, o: BuildOptions): jsPDF {
  const doc = new jsPDF({ orientation: def.orientation, unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const usable = pageW - MARGIN * 2;
  const all = 10 + def.columns.reduce((a, c) => a + c.width, 0);
  const totals = def.columns.filter((c) => c.type && !c.noTotal);
  const totalsHeight = totals.length ? 20 : 0;
  const right = (ci: number) => ci > 0 && Boolean(def.columns[ci - 1].type);

  for (let page = 0; page < o.pages; page++) {
    if (page > 0) doc.addPage();
    let y = drawHeader(doc, o.settings, def.title, serial(def.prefix, o.year, o.start + page));

    // Information card: two fields per line.
    if (def.fields.length) {
      const h = Math.ceil(def.fields.length / 2) * 11 + 3;
      card(doc, MARGIN, y, usable, h);
      def.fields.forEach((label, i) => {
        const x = MARGIN + 5 + (i % 2) * (usable / 2);
        const fy = y + 5.5 + Math.floor(i / 2) * 11;
        write(doc, label.toUpperCase(), x, fy, { size: 6.5, color: MUTED });
        doc.setDrawColor(...LINE);
        doc.setLineWidth(0.3);
        doc.line(x, fy + 5, x + usable / 2 - 12, fy + 5);
      });
      y += h + 5;
    }

    // Fill exactly one page: header, rows, totals, signatures, footer.
    const count = Math.max(3, Math.floor((pageH - y - 11 - SIGNATURE_HEIGHT - totalsHeight - 18) / ROW));
    let endY = y;
    autoTable(doc, {
      head: [['#', ...def.columns.map((c) => c.label)]],
      body: Array.from({ length: count }, (_, i) => [String(i + 1), ...def.columns.map(() => '')]),
      startY: y,
      theme: 'plain',
      margin: { left: MARGIN, right: MARGIN, top: 14, bottom: 12 },
      styles: { fontSize: 8.5, cellPadding: { top: 1.5, bottom: 1.5, left: 2, right: 2 }, minCellHeight: ROW, valign: 'middle', textColor: INK, lineColor: LINE, lineWidth: { bottom: 0.25 } },
      headStyles: { fillColor: INK, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.5, minCellHeight: 9, lineWidth: 0 },
      alternateRowStyles: { fillColor: SOFT },
      columnStyles: Object.fromEntries([10, ...def.columns.map((c) => c.width)].map((w, i) => [i, { cellWidth: (w / all) * usable }])),
      didParseCell: (d) => {
        if (right(d.column.index)) d.cell.styles.halign = 'right';
        if (d.column.index === 0) { d.cell.styles.textColor = d.section === 'head' ? [255, 255, 255] : MUTED; d.cell.styles.halign = 'center'; }
      },
      // faint column separators, so handwriting stays in its column
      didDrawCell: (d) => {
        endY = d.cell.y + d.cell.height;
        if (d.section === 'body' && d.column.index > 0) {
          doc.setDrawColor(...LINE);
          doc.setLineWidth(0.15);
          doc.line(d.cell.x, d.cell.y, d.cell.x, d.cell.y + d.cell.height);
        }
      },
    });

    let next = endY + 4;
    // Total boxes to fill in, aligned right; the last one is highlighted.
    if (totals.length) {
      const w = Math.min(52, (usable - 4 * (totals.length - 1)) / totals.length);
      let x = pageW - MARGIN - totals.length * w - 4 * (totals.length - 1);
      totals.forEach((c, i) => {
        const last = i === totals.length - 1;
        card(doc, x, next, w, 16, last ? ACCENT_SOFT : SOFT);
        write(doc, `TOTAL ${c.label.toUpperCase()}`, x + 4, next + 5.5, { size: 6.5, color: last ? ACCENT : MUTED });
        x += w + 4;
      });
      next += totalsHeight;
    }
    drawSignatures(doc, def.signatures, next);
  }
  addPageFooters(doc, o.settings);
  return doc;
}

export function buildDocument(def: Doc, o: BuildOptions): jsPDF {
  return def.kind === 'ticket' ? buildTickets(def, o) : buildRegister(def, o);
}
