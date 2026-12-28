export type LoadUnit = 'kW' | 'kVA';
export type PowerFactor = 0.8 | 0.9 | 1.0;
export type PhaseConfig = '1-Phase' | '3-Phase';
export type BackupDurationHours = 0.25 | 0.5 | 1 | 2 | 4;
export type BatteryChemistry = 'SMF' | 'LFP';

export interface SizingInput {
  clientName: string;
  loadValue: number;
  loadUnit: LoadUnit;
  powerFactor: PowerFactor;
  phase: PhaseConfig;
  backupHours: BackupDurationHours;
  batteryChemistry: BatteryChemistry;
  includeMargin: boolean;
}

export interface SizingResult {
  // Raw & intermediate load metrics
  effectiveKW: number;
  rawKVA: number;
  marginMultiplier: number;
  requiredKVA: number;
  recommendedKVA: number;
  exceedsSingleMax: boolean;

  // DC Bus & Battery metrics
  dcBusVoltage: number;
  blocksPerString: number;
  requiredWh: number;
  inverterEfficiency: number;
  depthOfDischarge: number;
  requiredAh: number;
  selectedBlockAh: number;
  parallelStrings: number;
  totalBatteryBlocks: number;
  installedBankAh: number;

  // AC Input & Protection metrics
  voltageLine: number;
  fullLoadCurrent: number;
  protectionAmpsRaw: number;
  recommendedBreakerAmps: number;
  breakerType: 'MCB' | 'MCCB';
  recommendedCableNote: string;
}

export const STANDARD_UPS_RATINGS = [
  1, 2, 3, 5, 6, 10, 15, 20, 30, 40, 60, 80, 100, 120, 160, 200, 250, 300, 400, 500,
] as const;

export const STANDARD_BATTERY_AH = [
  7, 9, 12, 18, 26, 42, 65, 100, 120, 150, 200,
] as const;

export const STANDARD_BREAKER_RATINGS = [
  16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 630, 800,
] as const;

const INVERTER_EFFICIENCY = 0.92;

function roundUpToStandard(value: number, standards: readonly number[]): number {
  for (const rating of standards) {
    if (rating >= value) {
      return rating;
    }
  }
  return standards[standards.length - 1];
}

function getDcBusConfig(kva: number): { voltage: number; blocksPerString: number } {
  if (kva <= 3) return { voltage: 72, blocksPerString: 6 };
  if (kva <= 10) return { voltage: 192, blocksPerString: 16 };
  if (kva <= 30) return { voltage: 240, blocksPerString: 20 };
  if (kva <= 100) return { voltage: 360, blocksPerString: 30 };
  return { voltage: 384, blocksPerString: 32 };
}

function getRecommendedCableSize(breakerAmps: number, phase: PhaseConfig): string {
  const corePrefix = phase === '1-Phase' ? '3C' : '4C';
  if (breakerAmps <= 16) return `${corePrefix} × 2.5 sq.mm Cu Armoured`;
  if (breakerAmps <= 25) return `${corePrefix} × 4 sq.mm Cu Armoured`;
  if (breakerAmps <= 32) return `${corePrefix} × 6 sq.mm Cu Armoured`;
  if (breakerAmps <= 50) return `${corePrefix} × 10 sq.mm Cu Armoured`;
  if (breakerAmps <= 63) return `${corePrefix} × 16 sq.mm Cu Armoured`;
  if (breakerAmps <= 100) return `${corePrefix} × 25 sq.mm Cu Armoured`;
  if (breakerAmps <= 125) return `${corePrefix} × 35 sq.mm Cu Armoured`;
  if (breakerAmps <= 160) return `${corePrefix} × 50 sq.mm Cu Armoured`;
  if (breakerAmps <= 200) return `${corePrefix} × 70 sq.mm Cu Armoured`;
  if (breakerAmps <= 250) return `${corePrefix} × 95 sq.mm Cu Armoured`;
  if (breakerAmps <= 315) return `${corePrefix} × 150 sq.mm Cu Armoured`;
  if (breakerAmps <= 400) return `${corePrefix} × 240 sq.mm Cu Armoured`;
  if (breakerAmps <= 630) return `2 Runs × ${corePrefix} × 185 sq.mm Cu Armoured`;
  return `2 Runs × ${corePrefix} × 300 sq.mm Cu Armoured`;
}

/**
 * Deterministic Prostarm UPS & Battery Sizing Engine.
 * Computes UPS kVA rating, DC bus & battery bank sizing, and input protection.
 */
export function calculateSizing(input: SizingInput): SizingResult {
  const safeLoad = Number.isFinite(input.loadValue) && input.loadValue > 0 ? input.loadValue : 1;
  const pf = input.powerFactor;

  const effectiveKW = input.loadUnit === 'kW' ? safeLoad : safeLoad * pf;
  const rawKVA = input.loadUnit === 'kW' ? safeLoad / pf : safeLoad;
  const marginMultiplier = input.includeMargin ? 1.25 : 1.0;
  const requiredKVA = rawKVA * marginMultiplier;

  const exceedsSingleMax = requiredKVA > STANDARD_UPS_RATINGS[STANDARD_UPS_RATINGS.length - 1];
  const recommendedKVA = roundUpToStandard(requiredKVA, STANDARD_UPS_RATINGS);

  const { voltage: dcBusVoltage, blocksPerString } = getDcBusConfig(recommendedKVA);

  const requiredWh = effectiveKW * 1000 * input.backupHours;
  const depthOfDischarge = input.batteryChemistry === 'SMF' ? 0.5 : 0.8;
  const requiredAh = Math.ceil(requiredWh / (dcBusVoltage * INVERTER_EFFICIENCY * depthOfDischarge));

  const maxSingleAh = STANDARD_BATTERY_AH[STANDARD_BATTERY_AH.length - 1];
  const parallelStrings = requiredAh > maxSingleAh ? Math.ceil(requiredAh / maxSingleAh) : 1;
  const ahPerStringNeeded = Math.ceil(requiredAh / parallelStrings);
  const selectedBlockAh = roundUpToStandard(ahPerStringNeeded, STANDARD_BATTERY_AH);

  const totalBatteryBlocks = blocksPerString * parallelStrings;
  const installedBankAh = selectedBlockAh * parallelStrings;

  const voltageLine = input.phase === '1-Phase' ? 230 : 415;
  const fullLoadCurrent =
    input.phase === '1-Phase'
      ? (recommendedKVA * 1000) / 230
      : (recommendedKVA * 1000) / (Math.sqrt(3) * 415);

  const protectionAmpsRaw = fullLoadCurrent * 1.25;
  const recommendedBreakerAmps = roundUpToStandard(protectionAmpsRaw, STANDARD_BREAKER_RATINGS);
  const breakerType: 'MCB' | 'MCCB' = recommendedBreakerAmps <= 63 ? 'MCB' : 'MCCB';
  const recommendedCableNote = getRecommendedCableSize(recommendedBreakerAmps, input.phase);

  return {
    effectiveKW,
    rawKVA,
    marginMultiplier,
    requiredKVA,
    recommendedKVA,
    exceedsSingleMax,
    dcBusVoltage,
    blocksPerString,
    requiredWh,
    inverterEfficiency: INVERTER_EFFICIENCY,
    depthOfDischarge,
    requiredAh,
    selectedBlockAh,
    parallelStrings,
    totalBatteryBlocks,
    installedBankAh,
    voltageLine,
    fullLoadCurrent,
    protectionAmpsRaw,
    recommendedBreakerAmps,
    breakerType,
    recommendedCableNote,
  };
}
