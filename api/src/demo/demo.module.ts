import { Module } from '@nestjs/common';
import { LandModule } from '../land/land.module';
import { DemoAndfSeed } from './demo-andf.seed';

// Donnees de demonstration (registre ANDF fictif) pour l'oral Confluences.
@Module({
  imports: [LandModule],
  providers: [DemoAndfSeed],
})
export class DemoModule {}
