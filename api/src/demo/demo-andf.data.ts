// Registre ANDF fictif pour la demonstration Confluences Togo.
// Donnees entierement fictives : aucun lien avec le livre foncier reel de l'ANDF.
import type { LegalStatusInput } from '../land/parcel-status.service';

export interface DemoParcel {
  key: string;
  commune: string;
  locality: string;
  // Coin sud-ouest [longitude, latitude] et taille [largeur, hauteur] en metres.
  sw: [number, number];
  size: [number, number];
  fix: 'FIXED' | 'FLOAT';
  // [voisins convoques, voisins presents]
  neighbours?: [number, number];
  status?: LegalStatusInput;
  attestation?: boolean;
  // Taille de la version 2 (limite corrigee apres bornage).
  version2Size?: [number, number];
}

export const DEMO_ANDF_PARCELS: DemoParcel[] = [
  {
    key: 'andf-demo-01',
    commune: 'AG3',
    locality: 'Agoe-Nyive 3, Lome',
    sw: [1.20412, 6.23518],
    size: [24, 25.5],
    fix: 'FIXED',
    neighbours: [4, 4],
    status: {
      legalStatus: 'TITRE',
      source: 'ANDF demo - livre foncier fictif',
      documentDate: '2025-06-12',
      titleNumber: 'TF-DEMO-0457',
    },
    attestation: true,
  },
  {
    key: 'andf-demo-02',
    commune: 'GO1',
    locality: 'Golfe 1, Lome',
    sw: [1.23105, 6.13842],
    size: [20, 30],
    fix: 'FIXED',
    neighbours: [2, 1],
    status: {
      legalStatus: 'EN_LITIGE',
      source: 'ANDF demo - opposition enregistree (fictive)',
      documentDate: '2026-09-30',
      disputeNote:
        'Double vente : deux acheteurs pour la meme parcelle (cas fictif).',
    },
  },
  {
    key: 'andf-demo-03',
    commune: 'AG1',
    locality: 'Agoe-Nyive 1, Lome',
    sw: [1.19876, 6.22074],
    size: [22, 22],
    fix: 'FLOAT',
    status: {
      legalStatus: 'COUTUMIER_NON_TITRE',
      source: 'ANDF demo - convention de vente coutumiere (fictive)',
      documentDate: '2024-03-18',
    },
  },
  {
    key: 'andf-demo-04',
    commune: 'GO5',
    locality: 'Golfe 5, Lome',
    sw: [1.18803, 6.16725],
    size: [18, 25],
    fix: 'FIXED',
  },
  {
    key: 'andf-demo-05',
    commune: 'GO3',
    locality: 'Golfe 3, Lome',
    sw: [1.21542, 6.15318],
    size: [25, 24],
    fix: 'FIXED',
    neighbours: [3, 3],
    status: {
      legalStatus: 'TITRE',
      source: 'ANDF demo - livre foncier fictif',
      documentDate: '2023-11-02',
      titleNumber: 'TF-DEMO-1182',
    },
    attestation: true,
  },
  {
    key: 'andf-demo-06',
    commune: 'AG6',
    locality: 'Agoe-Nyive 6, Lome',
    sw: [1.17955, 6.25106],
    size: [30, 20],
    fix: 'FIXED',
    neighbours: [4, 2],
    status: {
      legalStatus: 'EN_LITIGE',
      source: "ANDF demo - recours d'heritiers (fictif)",
      documentDate: '2026-05-14',
      disputeNote: 'Succession contestee entre heritiers (cas fictif).',
    },
  },
  {
    key: 'andf-demo-07',
    commune: 'GO7',
    locality: 'Golfe 7, Lome',
    sw: [1.26214, 6.15877],
    size: [20, 25],
    fix: 'FIXED',
    neighbours: [4, 4],
    status: {
      legalStatus: 'COUTUMIER_NON_TITRE',
      source: 'ANDF demo - procedure de titrage en cours (fictive)',
      documentDate: '2026-02-20',
    },
  },
  {
    key: 'andf-demo-08',
    commune: 'AG2',
    locality: 'Agoe-Nyive 2, Lome',
    sw: [1.21863, 6.24402],
    size: [20, 20],
    fix: 'FIXED',
    neighbours: [4, 4],
    status: {
      legalStatus: 'TITRE',
      source: 'ANDF demo - livre foncier fictif',
      documentDate: '2022-08-09',
      titleNumber: 'TF-DEMO-0093',
    },
    version2Size: [20, 24],
  },
];
