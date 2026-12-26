/**
 * Two kinds of documents:
 *  - ticket: a card given to someone. Several per page, to cut, or bound as a carbon book.
 *  - registre: a table that stays at the company.
 */
export type ValueType = 'number' | 'money';
export type Section = 'achat' | 'vente' | 'service' | 'caisse';

export interface TicketField {
  label: string;
  wide?: boolean;
  highlight?: boolean;
}

export interface TicketItem {
  key: string;
  label: string;
  unit: string;
}

export interface TicketDoc {
  kind: 'ticket';
  section: Section;
  id: string;
  name: string;
  purpose: string;
  title: string;
  prefix: string;
  before: TicketField[];
  items: TicketItem[];
  quantitiesOnly?: boolean; // no prices or total
  after: TicketField[];
  signatures: [string, string];
  note?: string;
}

export interface Column {
  label: string;
  width: number;
  type?: ValueType; // numbers are right aligned and get a total box
  noTotal?: boolean;
}

export interface RegisterDoc {
  kind: 'registre';
  id: string;
  name: string;
  purpose: string;
  title: string;
  prefix: string;
  orientation: 'portrait' | 'landscape';
  fields: string[];
  columns: Column[];
  signatures: string[];
}

export type Doc = TicketDoc | RegisterDoc;

const products: TicketItem[] = [
  { key: 'regimes', label: 'Régimes de palme (imise)', unit: 'kg' },
  { key: 'huile', label: 'Huile de palme (amavuta)', unit: 'L' },
];

const name = (label: string): TicketField => ({ label });
const phone: TicketField = { label: 'Téléphone' };
const paid: TicketField = { label: 'Montant payé' };
const rest: TicketField = { label: 'Reste à payer', highlight: true };
const words: TicketField = { label: 'Arrêté à la somme de (en lettres)', wide: true };
const reason: TicketField = { label: 'Motif', wide: true };
const amount = (label = 'Montant'): TicketField => ({ label, highlight: true, wide: true });

type Ticket = Omit<TicketDoc, 'kind'>;

/** The two factory services are paid per fût and never share a ticket. */
function service(id: string, title: string, heading: string, prefix: string, label: string): Ticket {
  return {
    section: 'service', id, name: title, purpose: `${label}, payé par fût`, title: heading, prefix,
    before: [name('Client'), phone], items: [{ key: 'fut', label, unit: 'fût' }],
    after: [paid, rest], signatures: ['Client', 'Machiniste'],
  };
}
const tickets: Ticket[] = [
  {
    section: 'achat', id: 'achat', name: 'Bon d’achat', purpose: 'Nous achetons à un fournisseur', title: 'BON D’ACHAT', prefix: 'BA',
    before: [name('Fournisseur'), phone], items: products, after: [paid, rest], signatures: ['Fournisseur', 'Acheteur'],
  },
  {
    section: 'vente', id: 'fagitire', name: 'Facture de vente', purpose: 'Nous vendons à un client', title: 'FACTURE', prefix: 'FA',
    before: [name('Client'), phone], items: products, after: [paid, rest, words], signatures: ['Client', 'Vendeur'],
    note: 'Document interne : ne remplace pas la facture OBR (EBMS).',
  },
  service('broyage', 'Ticket broyage (imise)', 'BROYAGE DES RÉGIMES', 'SB', 'Broyage des régimes (imise)'),
  service('extraction', 'Ticket extraction d’huile', 'EXTRACTION D’HUILE', 'SE', 'Extraction d’huile (inkungure)'),
  {
    section: 'vente', id: 'gutanga', name: 'Bon de livraison', purpose: 'La marchandise sort avec un transporteur', title: 'BON DE LIVRAISON', prefix: 'BL',
    before: [name('Client'), { label: 'Destination' }, { label: 'Transporteur' }, { label: 'Plaque du véhicule' }],
    items: products, quantitiesOnly: true, after: [], signatures: ['Magasinier', 'Réceptionnaire'],
  },
  {
    section: 'caisse', id: 'amafaranga', name: 'Reçu de caisse', purpose: 'De l’argent change de main', title: 'REÇU DE CAISSE', prefix: 'RC',
    before: [name('Reçu de'), name('Remis à'), amount(), words, reason],
    items: [], after: [], signatures: ['Donneur', 'Bénéficiaire'],
  },
  {
    section: 'caisse', id: 'avance', name: 'Bon d’avance', purpose: 'Avance à un travailleur ou fournisseur', title: 'BON D’AVANCE', prefix: 'AV',
    before: [name('Bénéficiaire'), phone, amount('Montant de l’avance'), words, reason],
    items: [], after: [], signatures: ['Bénéficiaire', 'Caissier'],
  },
  {
    section: 'caisse', id: 'depense', name: 'Bon de dépense', purpose: 'Carburant, pièces, transport…', title: 'BON DE DÉPENSE', prefix: 'BD',
    before: [name('Payé à'), name('N° de la pièce jointe'), amount(), words, reason],
    items: [], after: [], signatures: ['Demandeur', 'Autorisé par'],
  },
  {
    section: 'caisse', id: 'paie', name: 'Fiche de paie', purpose: 'Remise à chaque travailleur', title: 'FICHE DE PAIE', prefix: 'FP',
    before: [
      name('Nom du travailleur'), name('Période'), name('Jours travaillés'), name('Salaire par jour'),
      name('Salaire brut'), name('Avances'), amount('Net à payer'), words,
    ],
    items: [], after: [], signatures: ['Travailleur', 'Employeur'],
  },
];

const text = (label: string, width: number): Column => ({ label, width });
const num = (label: string, width: number, noTotal = false): Column => ({ label, width, type: 'number', noTotal });
const money = (label: string, width: number, noTotal = false): Column => ({ label, width, type: 'money', noTotal });
/** Purchases and sales share one layout. */
const trade = (who: string): Column[] => [
  text('Date', 20), text(who, 42), text('Produit', 30), num('Quantité', 20, true), text('Unité', 14), money('Prix unit.', 26, true),
  money('Montant', 32), money('Payé', 30), money('Reste', 30), text('Signature', 24),
];

type Register = Omit<RegisterDoc, 'kind'>;

function serviceRegister(id: string, label: string, title: string, prefix: string): Register {
  return {
    id, name: label, purpose: 'Fûts payés, un service par registre', title, prefix, orientation: 'landscape', fields: ['Machiniste'],
    columns: [text('Heure', 18), text('Client', 70), num('Fûts', 20), money('Prix / fût', 30, true), money('Montant', 34), money('Payé', 32), money('Reste', 32), text('Signature', 30)],
    signatures: ['Machiniste', 'Caissier', 'Gérant'],
  };
}
const registers: Register[] = [
  { id: 'r_imise', name: 'Registre des achats', purpose: 'Tous les achats du jour', title: 'REGISTRE DES ACHATS', prefix: 'RA', orientation: 'landscape', fields: [], columns: trade('Fournisseur'), signatures: ['Acheteur', 'Comptable', 'Gérant'] },
  { id: 'r_amavuta', name: 'Registre des ventes', purpose: 'Toutes les ventes du jour', title: 'REGISTRE DES VENTES', prefix: 'RV', orientation: 'landscape', fields: [], columns: trade('Client'), signatures: ['Vendeur', 'Comptable', 'Gérant'] },
  serviceRegister('r_broyage', 'Registre du broyage', 'REGISTRE DU BROYAGE (IMISE)', 'RB'),
  serviceRegister('r_extraction', 'Registre de l’extraction', 'REGISTRE DE L’EXTRACTION D’HUILE', 'RE'),
  {
    id: 'kasa', name: 'Livre de caisse', purpose: 'Argent entré et sorti', title: 'LIVRE DE CAISSE', prefix: 'LC', orientation: 'landscape', fields: ['Solde au début', 'Solde à la fin'],
    columns: [text('Date', 22), text('Libellé', 80), text('N° du bon', 28), money('Entrée', 32), money('Sortie', 32), money('Solde', 32, true)], signatures: ['Caissier', 'Comptable', 'Gérant'],
  },
  {
    id: 'ububiko', name: 'Fiche de stock', purpose: 'Une fiche par produit', title: 'FICHE DE STOCK', prefix: 'FS', orientation: 'portrait', fields: ['Produit', 'Stock au début'],
    columns: [text('Date', 24), text('Libellé / N° du bon', 60), num('Entrée', 26), num('Sortie', 26), num('Stock', 26, true), text('Visa', 22)], signatures: ['Magasinier', 'Gérant'],
  },
  {
    id: 'kwishura', name: 'Compte d’une personne', purpose: 'Suivi des avances et dettes', title: 'COMPTE FOURNISSEUR / TRAVAILLEUR', prefix: 'CP', orientation: 'portrait', fields: ['Nom', 'Téléphone'],
    columns: [text('Date', 24), text('Libellé', 60), money('Nous devons', 32), money('Nous payons', 32), money('Solde', 32, true), text('Visa', 22)], signatures: ['Intéressé', 'Comptable'],
  },
  {
    id: 'ukwitaba', name: 'Liste de présence', purpose: 'Présence de la semaine', title: 'LISTE DE PRÉSENCE', prefix: 'LP', orientation: 'landscape', fields: ['Semaine du', 'au'],
    columns: [text('Nom', 55), text('Fonction', 30), text('Lun', 17), text('Mar', 17), text('Mer', 17), text('Jeu', 17), text('Ven', 17), text('Sam', 17), text('Dim', 17), num('Jours', 18)], signatures: ['Chef d’équipe', 'Gérant'],
  },
  {
    id: 'imishahara', name: 'État des salaires', purpose: 'Paie de toute l’équipe', title: 'ÉTAT DES SALAIRES', prefix: 'ES', orientation: 'landscape', fields: ['Mois'],
    columns: [text('Nom', 50), text('Fonction', 30), num('Jours', 16), money('Par jour', 28, true), money('Brut', 30), money('Avances', 28), money('Net', 30), text('Signature', 30)], signatures: ['Comptable', 'Gérant'],
  },
  {
    id: 'imashini', name: 'Entretien des machines', purpose: 'Pannes et réparations', title: 'ENTRETIEN DES MACHINES', prefix: 'EM', orientation: 'landscape', fields: [],
    columns: [text('Date', 22), text('Machine', 35), text('Panne', 55), text('Travail fait', 55), text('Technicien', 32), money('Coût', 30), text('Visa', 22)], signatures: ['Chef d’usine', 'Gérant'],
  },
  {
    id: 'uruganda', name: 'Rapport journalier', purpose: 'Ce que l’usine a fait aujourd’hui', title: 'RAPPORT JOURNALIER', prefix: 'RJ', orientation: 'landscape', fields: ['Responsable', 'Équipe'],
    columns: [text('Activité', 70), num('Fûts', 18), num('Huile (L)', 24), num('Noix (kg)', 24), money('Recette', 32), money('Dépense', 32), text('Observation', 55)], signatures: ['Responsable', 'Gérant'],
  },
  {
    id: 'raporo', name: 'Rapport mensuel', purpose: 'Résumé pour le patron', title: 'RAPPORT MENSUEL', prefix: 'RP', orientation: 'portrait', fields: ['Mois', 'Préparé par'],
    columns: [text('Rubrique', 70), num('Quantité', 30, true), money('Recettes', 36), money('Dépenses', 36), text('Observation', 40)], signatures: ['Comptable', 'Gérant'],
  },
];

export const documents: Doc[] = [
  ...tickets.map((d): TicketDoc => ({ ...d, kind: 'ticket' })),
  ...registers.map((d): RegisterDoc => ({ ...d, kind: 'registre' })),
];

export function serial(prefix: string, year: string, n: number): string {
  return `${prefix}-${year}-${String(n).padStart(4, '0')}`;
}
