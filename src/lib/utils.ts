import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function nowISO(): string {
  return new Date().toISOString();
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-BI');
}

export function formatNumber(n: number, decimals = 0): string {
  return new Intl.NumberFormat('fr-BI', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
    .format(Number.isFinite(n) ? n : 0)
    .replace(/[\u202f\u00a0]/g, ' ');
}

export function formatMoney(n: number, currency = 'BIF'): string {
  const raw = (currency || 'BIF').toUpperCase();
  const cur = raw === 'FCFA' ? 'BIF' : raw;
  const value = Math.round(Number.isFinite(n) ? n : 0);
  return `${formatNumber(value, 0)} ${cur}`;
}

export function formatKg(n: number): string {
  return `${formatNumber(n, 1)} kg`;
}

export function monthKey(dateISO: string): string {
  return dateISO.slice(0, 7); // YYYY-MM
}

export function sum<T>(items: T[], pick: (t: T) => number): number {
  return items.reduce((acc, it) => acc + (Number(pick(it)) || 0), 0);
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function escapeCsv(value: unknown): string {
  const s = String(value ?? '');
  if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}
