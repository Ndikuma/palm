import { db } from './database';
import type { CompanySettings } from '@/types';

const defaultSettings: CompanySettings = {
  id: 'settings',
  companyName: 'Uruganda rw\'Amavuta y\'Imise',
  address: 'Burundi',
  phone: '',
  currency: 'BIF',
  unitWeight: 'kg',
  managerName: '',
  footerNote: 'Édité avec PalmAgri Manager',
};

export async function seedDatabase() {
  const existingSettings = await db.settings.get('settings');
  if (!existingSettings) {
    await db.settings.put(defaultSettings);
  } else if (existingSettings.footerNote === 'Vyakozwe na PalmAgri Manager') {
    await db.settings.put({ ...existingSettings, footerNote: defaultSettings.footerNote });
  }
}
