import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Save, Building2 } from 'lucide-react';
import { db } from '@/db/database';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function SettingsPage() {
  const settings = useLiveQuery(() => db.settings.get('settings'));
  const [form, setForm] = useState({
    companyName: '',
    address: '',
    phone: '',
    currency: 'BIF',
    unitWeight: 'kg',
    managerName: '',
    footerNote: '',
    nif: '',
    rc: '',
    logoDataUrl: '',
  });
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (settings) {
      setForm({
        companyName: settings.companyName || '',
        address: settings.address || '',
        phone: settings.phone || '',
        currency: 'BIF',
        unitWeight: settings.unitWeight || 'kg',
        managerName: settings.managerName || '',
        footerNote: settings.footerNote || '',
        nif: settings.nif || '',
        rc: settings.rc || '',
        logoDataUrl: settings.logoDataUrl || '',
      });
    }
  }, [settings]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.settings.put({ ...settings, id: 'settings', ...form, currency: 'BIF' });
    setStatus('Enregistré.');
    setTimeout(() => setStatus(''), 2000);
  };

  const onLogo = async (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, logoDataUrl: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Paramètres" subtitle="Société." />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Building2 className="h-4 w-4 text-[#c45a2a]" />Société</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Nom de la société</Label>
              <Input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Téléphone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Gérant</Label>
                <Input value={form.managerName} onChange={(e) => setForm({ ...form, managerName: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>NIF</Label>
                <Input value={form.nif} onChange={(e) => setForm({ ...form, nif: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>RC</Label>
                <Input value={form.rc} onChange={(e) => setForm({ ...form, rc: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Adresse</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Burundi" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Monnaie</Label>
                <Input value="BIF" disabled className="bg-stone-100 text-stone-600" />
              </div>
              <div className="space-y-1.5">
                <Label>Logo (PDF)</Label>
                <Input type="file" accept="image/*" onChange={(e) => void onLogo(e.target.files?.[0] || null)} />
              </div>
            </div>
            {form.logoDataUrl && (
              <div className="flex items-center gap-3">
                <img src={form.logoDataUrl} alt="Logo" className="h-14 w-14 rounded-2xl border border-stone-200 object-contain bg-white p-1" />
                <Button type="button" variant="ghost" size="sm" onClick={() => setForm({ ...form, logoDataUrl: '' })}>Retirer</Button>
              </div>
            )}
            <div className="flex items-center gap-3 pt-1">
              <Button type="submit" className="w-full sm:w-auto"><Save className="h-4 w-4" />Enregistrer</Button>
              {status && <span className="text-sm text-[#c45a2a]">{status}</span>}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
