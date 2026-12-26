import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft, BookOpen, Boxes, CalendarCheck, ClipboardList, Cog, Droplets, FileDown, FileText, HandCoins, Printer,
  ReceiptText, ShoppingBasket, Truck, Users, Wallet, Wrench, type LucideIcon,
} from 'lucide-react';
import { db } from '@/db/database';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { todayISO } from '@/lib/utils';
import { PER_PAGE, buildDocument, numbersUsed, type BuildOptions } from '@/features/documents/build';
import { documents, serial, type Doc } from '@/features/documents/definitions';

const icons: Record<string, LucideIcon> = {
  achat: ShoppingBasket, fagitire: ReceiptText, broyage: Cog, extraction: Droplets, gutanga: Truck, amafaranga: HandCoins, avance: Wallet, depense: ClipboardList, paie: Users,
  r_imise: BookOpen, r_amavuta: BookOpen, r_broyage: Cog, r_extraction: Droplets, kasa: Wallet, ububiko: Boxes, kwishura: ClipboardList, ukwitaba: CalendarCheck, imishahara: Users, imashini: Wrench,
};

const sections: { title: string; hint: string; has: (d: Doc) => boolean }[] = [
  { title: 'Achats', hint: 'Ce que nous achetons', has: (d) => d.kind === 'ticket' ? d.section === 'achat' : d.id === 'r_imise' },
  { title: 'Ventes', hint: 'Ce que nous vendons', has: (d) => d.kind === 'ticket' ? d.section === 'vente' : d.id === 'r_amavuta' },
  { title: 'Services à l’usine', hint: 'Payés par fût, chacun à part', has: (d) => d.kind === 'ticket' ? d.section === 'service' : ['r_broyage', 'r_extraction'].includes(d.id) },
  { title: 'Caisse et personnel', hint: 'Reçus, avances, dépenses, paie', has: (d) => (d.kind === 'ticket' ? d.section === 'caisse' : ['kasa', 'kwishura', 'ukwitaba', 'imishahara'].includes(d.id)) },
  { title: 'Usine et rapports', hint: 'Stock, machines, rapports', has: (d) => ['ububiko', 'imashini', 'uruganda', 'raporo'].includes(d.id) },
];

function Picker({ onPick }: { onPick: (d: Doc) => void }) {
  return (
    <div className="space-y-7">
      {sections.map((section) => (
        <section key={section.title}>
          <h2 className="text-base font-bold text-stone-900">{section.title}</h2>
          <p className="mb-3 text-sm text-stone-500">{section.hint}</p>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {documents.filter(section.has).map((d) => {
              const Icon = icons[d.id] ?? FileText;
              return (
                <button key={d.id} type="button" onClick={() => onPick(d)} className="flex flex-col items-start gap-2 rounded-2xl border border-stone-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#c45a2a] hover:shadow-md">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fbf1ec] text-[#c45a2a]"><Icon className="h-5 w-5" /></span>
                  <span className="text-sm font-semibold leading-snug text-stone-900">{d.name}</span>
                  <span className="text-xs leading-snug text-stone-500">{d.purpose}</span>
                  <span className="mt-auto rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600">{d.kind === 'ticket' ? 'Ticket' : 'Registre'}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}


function Editor({ def, onBack }: { def: Doc; onBack: () => void }) {
  const settings = useLiveQuery(() => db.settings.get('settings'));
  const [startInput, setStartInput] = useState('');
  const [pagesInput, setPagesInput] = useState('');
  const [carbon, setCarbon] = useState(false);

  const year = todayISO().slice(0, 4);
  const nextNumber = settings?.receiptCounters?.[def.id] ?? 1;
  const options: BuildOptions = {
    year, settings, carbon,
    start: Math.max(1, Math.floor(Number(startInput)) || nextNumber),
    pages: Math.min(100, Math.max(1, Math.floor(Number(pagesInput)) || 1)),
  };
  const used = numbersUsed(def, options);
  const fileName = `${serial(def.prefix, year, options.start)}.pdf`;

  const make = async (action: 'print' | 'save') => {
    const doc = buildDocument(def, options);
    if (action === 'save') doc.save(fileName);
    else {
      doc.autoPrint(); // the PDF viewer opens its print window
      const url = URL.createObjectURL(doc.output('blob'));
      if (!window.open(url, '_blank')) doc.save(fileName); // window blocked: download instead
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
    if (!settings) return;
    const next = Math.max(nextNumber, options.start + used);
    await db.settings.update('settings', { receiptCounters: { ...settings.receiptCounters, [def.id]: next } });
    setStartInput('');
  };

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-[#c45a2a]"><ArrowLeft className="h-4 w-4" />Tous les documents</button>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-stone-900">{def.name}</h2>
        <p className="text-sm text-stone-500">{def.purpose}</p>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Nombre de pages A4{def.kind === 'ticket' ? ` (${PER_PAGE} tickets par page)` : ''}</Label>
              <Input type="number" min={1} max={100} value={pagesInput} placeholder="1" onChange={(e) => setPagesInput(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Premier numéro</Label>
              <Input type="number" min={1} value={startInput} placeholder={String(nextNumber)} onChange={(e) => setStartInput(e.target.value)} />
            </div>
          </div>
          <p className="text-sm text-stone-600">
            Numéros : <b>{serial(def.prefix, year, options.start)}</b>{used > 1 && <> à <b>{serial(def.prefix, year, options.start + used - 1)}</b></>}
          </p>
          {def.kind === 'ticket' && (
            <label className="flex items-start gap-3 rounded-2xl bg-stone-50 p-3 text-sm">
              <input type="checkbox" className="mt-1 h-4 w-4" checked={carbon} onChange={(e) => setCarbon(e.target.checked)} />
              <span><b>Carnet avec carbone</b> — chaque page « original » est suivie de son « duplicata ». Imprimer sur une seule face, agrafer à gauche, glisser le carbone entre les deux.</span>
            </label>
          )}
          <p className="text-xs text-stone-500">Imprimez en A4, à « taille réelle » (100 %).</p>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button onClick={() => void make('print')}><Printer className="h-4 w-4" />Imprimer</Button>
        <Button variant="outline" onClick={() => void make('save')}><FileDown className="h-4 w-4" />Télécharger le PDF</Button>
      </div>
    </div>
  );
}

export function DocumentsPage() {
  const [selected, setSelected] = useState<Doc | null>(null);
  return selected ? <Editor def={selected} onBack={() => setSelected(null)} /> : <Picker onPick={setSelected} />;
}
