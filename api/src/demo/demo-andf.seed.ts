import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { DataSource } from 'typeorm';
import { rowsOf } from '../audit/sql-runner';
import { AttestationService } from '../land/attestation/attestation.service';
import type { ParcelBoundary } from '../land/parcel-version.entity';
import { ParcelStatusService } from '../land/parcel-status.service';
import { ParcelService, type LandActor } from '../land/parcel.service';
import { DEMO_ANDF_PARCELS, type DemoParcel } from './demo-andf.data';

// Charge le registre ANDF fictif au demarrage, en passant par les services
// metier (controle de chevauchement, versions, journal). Relancable : la cle
// Idempotency-Key est fixe, le statut et l'attestation ne sont rejoues que
// s'ils manquent. Desactive avec DEMO_ANDF_SEED=false.

// Identifiant stable derive d'un texte, au format UUID.
export function demoUuid(text: string): string {
  const h = createHash('sha256')
    .update(`geosmart-demo-andf:${text}`)
    .digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

const SURVEYOR: LandActor = {
  id: demoUuid('geometre'),
  role: 'GEOMETRE',
  registeredSurveyor: true,
  accountActive: true,
  fullName: 'Geometre demo (fictif)',
  ordreNumber: 'OGET-DEMO-001',
};
const ADMIN: LandActor = {
  id: demoUuid('admin'),
  role: 'ADMIN',
  accountActive: true,
};
const SIDES = ['N', 'S', 'E', 'O'] as const;

export function rectangle(sw: [number, number], size: [number, number]) {
  const [lon, lat] = sw;
  const dlon = size[0] / 110_600;
  const dlat = size[1] / 110_570;
  const r = (v: number) => Math.round(v * 1e7) / 1e7;
  const ring = [
    [lon, lat],
    [lon + dlon, lat],
    [lon + dlon, lat + dlat],
    [lon, lat + dlat],
    [lon, lat],
  ];
  return { type: 'Polygon', coordinates: [ring.map(([x, y]) => [r(x), r(y)])] };
}

function boundaries(key: string, fix: DemoParcel['fix']): ParcelBoundary[] {
  return [0, 1, 2, 3].map((i) => ({
    pointNumber: i + 1,
    surveyPointId: demoUuid(`${key}-borne-${i + 1}`),
    name: `B${i + 1}`,
    fixQuality: fix,
    pdop: fix === 'FIXED' ? 1.3 : 2.8,
    satellitesCount: fix === 'FIXED' ? 24 : 14,
    instrument: 'UM982',
    recordedAt: `2026-12-02T09:${String(10 + 3 * i).padStart(2, '0')}:00Z`,
  }));
}

function bornage(n?: [number, number]) {
  if (!n) return undefined;
  const [total, present] = n;
  return {
    heldAt: '2026-12-02T08:30:00Z',
    neighbours: SIDES.slice(0, total).map((side, i) => ({
      name: `Voisin ${side} (fictif)`,
      side,
      present: i < present,
      ...(i < present ? {} : { representedBy: 'Chef de quartier (fictif)' }),
    })),
  };
}

@Injectable()
export class DemoAndfSeed implements OnApplicationBootstrap {
  private readonly logger = new Logger('demo-andf');

  constructor(
    private readonly db: DataSource,
    private readonly parcels: ParcelService,
    private readonly status: ParcelStatusService,
    private readonly attestations: AttestationService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (
      process.env.DEMO_ANDF_SEED === 'false' ||
      process.env.NODE_ENV === 'test'
    )
      return;
    try {
      await this.seed();
    } catch (e) {
      // Une demo incomplete ne doit jamais empecher l'API de demarrer.
      this.logger.error(`Chargement interrompu : ${(e as Error).message}`);
    }
  }

  async seed(): Promise<string[]> {
    const ids: string[] = [];
    for (const p of DEMO_ANDF_PARCELS) {
      const parcel = await this.parcels.create(
        SURVEYOR,
        {
          surveySessionId: demoUuid(`${p.key}-session`),
          commune: p.commune,
          locality: p.locality,
          geometry: rectangle(p.sw, p.size),
          boundaries: boundaries(p.key, p.fix),
          bornage: bornage(p.neighbours),
        },
        demoUuid(p.key),
      );
      const id = parcel.id;
      ids.push(id);

      let current = await this.status.getPublicStatus(id);
      if (p.version2Size && current.version === 1) {
        await this.parcels.update(SURVEYOR, id, {
          expectedVersion: 1,
          geometry: rectangle(p.sw, p.version2Size),
          boundaries: boundaries(`${p.key}-v2`, 'FIXED'),
          reason: 'Limite nord corrigee apres bornage contradictoire (fictif)',
          bornage: bornage(p.neighbours),
        });
        current = await this.status.getPublicStatus(id);
      }
      if (p.status && current.legalStatus !== p.status.legalStatus) {
        await this.status.setLegalStatus(ADMIN, id, p.status);
      }
      if (p.attestation) {
        const existing = rowsOf<{ number: string }>(
          await this.db.query(
            'SELECT number FROM attestations WHERE parcel_id = $1 LIMIT 1',
            [id],
          ),
        );
        if (existing.length === 0) await this.attestations.issue(SURVEYOR, id);
      }
    }
    this.logger.log(`Registre ANDF fictif pret : ${ids.join(', ')}`);
    return ids;
  }
}
