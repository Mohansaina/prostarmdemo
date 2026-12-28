import { BatteryChemistry, SizingResult } from './sizingEngine';

export interface ProstarmUpsSeries {
  seriesName: string;
  skuCode: string;
  topology: string;
  powerFactorSpec: string;
  efficiencySpec: string;
  keyHighlights: string[];
  recommendedApplications: string;
}

export interface BatteryProductMatch {
  productName: string;
  chemistryLabel: string;
  specSummary: string;
  rackNote: string;
}

export interface CatalogMatch {
  ups: ProstarmUpsSeries;
  battery: BatteryProductMatch;
  protectionSummary: string;
  cableSummary: string;
}

export function matchProstarmCatalog(
  sizing: SizingResult,
  chemistry: BatteryChemistry
): CatalogMatch {
  const kva = sizing.recommendedKVA;
  let ups: ProstarmUpsSeries;

  if (kva <= 3) {
    ups = {
      seriesName: 'Prostarm PM900 PRO',
      skuCode: `PM900-PRO-${kva}K`,
      topology: 'APFC True Online Double Conversion',
      powerFactorSpec: 'Output PF 0.9',
      efficiencySpec: 'Up to 92% AC-AC Efficiency',
      keyHighlights: [
        'DSP-controlled pure sine wave output',
        'Wide input voltage window (110V–300V)',
        'Compact tower footprint for branch & edge IT',
      ],
      recommendedApplications: 'Small Offices, Clinics, Retail POS, Branch Banking',
    };
  } else if (kva <= 10) {
    ups = {
      seriesName: 'Prostarm PM900-G4',
      skuCode: `PM900-G4-${kva}K`,
      topology: 'APFC Online Double Conversion',
      powerFactorSpec: 'Unity PF 1.0',
      efficiencySpec: 'Up to 95% Efficiency (98% ECO)',
      keyHighlights: [
        'Unity output power factor delivers full kW capacity',
        'Active input power factor correction (PF > 0.99)',
        'Smart LCD diagnostics & SNMP/Modbus ready',
      ],
      recommendedApplications: 'Labs, Diagnostics, Server Rooms, Commercial Offices',
    };
  } else if (kva <= 20) {
    ups = {
      seriesName: 'Prostarm PM900RT-G4',
      skuCode: `PM900RT-G4-${kva}K`,
      topology: '3:1 / 1:1 Configurable Online UPS',
      powerFactorSpec: 'Unity PF 1.0',
      efficiencySpec: 'Up to 95.5% Efficiency',
      keyHighlights: [
        'Flexible 3-phase or 1-phase input/output architecture',
        'Rack/Tower convertible chassis with hot-swap bypass',
        'High overload capability for medical & lab equipment',
      ],
      recommendedApplications: 'Hospitals, Pathology Labs, Telecom Nodes, Edge Data Centers',
    };
  } else if (kva <= 30) {
    ups = {
      seriesName: 'Prostarm PM 990 G-5',
      skuCode: `PM990-G5-${kva}K`,
      topology: 'IGBT-PWM Transformerless Online UPS',
      powerFactorSpec: 'Unity PF 1.0',
      efficiencySpec: 'Up to 96% Double Conversion Efficiency',
      keyHighlights: [
        '3-level IGBT inverter & rectifier for ultra-low THDi (<3%)',
        'Unity PF 1.0 maximizes usable real power (30 kVA = 30 kW)',
        'Parallelable up to 4 units for N+1 redundancy',
      ],
      recommendedApplications: 'Medium Hospitals, MRI/CT Support, Enterprise IT, Automation',
    };
  } else if (kva <= 120) {
    ups = {
      seriesName: 'Prostarm PM890 IR',
      skuCode: `PM890-IR-${kva}K`,
      topology: 'Low Frequency IGBT Rectifier w/ Galvanic Isolation Transformer',
      powerFactorSpec: 'Output PF 0.9 / 1.0',
      efficiencySpec: 'Up to 94.5% w/ Built-in Isolation',
      keyHighlights: [
        'Inbuilt output galvanic isolation transformer for harsh industrial grids',
        'High short-circuit & regenerative load withstand capability',
        'Front-access serviceable modular power assemblies',
      ],
      recommendedApplications: 'Data Centers, CNC & Process Plants, Hospitals, Heavy Industry',
    };
  } else {
    ups = {
      seriesName: 'Prostarm PM 660 Modular',
      skuCode: `PM660-MOD-${kva}K`,
      topology: 'Scalable Hot-Swappable Modular Online UPS',
      powerFactorSpec: 'Unity PF 1.0',
      efficiencySpec: 'Up to 96.5% Efficiency',
      keyHighlights: [
        'Hot-swappable 30/50 kVA power modules for zero-downtime MTTR',
        'Pay-as-you-grow N+X redundancy in single cabinet footprint',
        'Intelligent sleep mode optimizes efficiency at partial loads',
      ],
      recommendedApplications: 'Hyperscale & Colocation Data Centers, Large Industrial Plants',
    };
  }

  const battery: BatteryProductMatch =
    chemistry === 'LFP'
      ? {
          productName: 'Prostarm LFP Rack Module',
          chemistryLabel: 'Lithium-Ion (LiFePO4)',
          specSummary: `${sizing.dcBusVoltage}V DC Bus • ${sizing.installedBankAh} Ah (${sizing.parallelStrings} ${sizing.parallelStrings === 1 ? 'String' : 'Parallel Strings'})`,
          rackNote: `${sizing.totalBatteryBlocks} × 12V-eq LFP Modules (${sizing.selectedBlockAh} Ah) with Integrated Smart BMS`,
        }
      : {
          productName: 'Prostarm SMF VRLA Bank',
          chemistryLabel: 'Sealed Maintenance-Free Lead-Acid',
          specSummary: `${sizing.dcBusVoltage}V DC Bus • ${sizing.installedBankAh} Ah (${sizing.parallelStrings} ${sizing.parallelStrings === 1 ? 'String' : 'Parallel Strings'})`,
          rackNote: `${sizing.totalBatteryBlocks} × 12V ${sizing.selectedBlockAh} Ah VRLA Blocks in Powder-Coated MS Rack`,
        };

  const phaseLabel = sizing.voltageLine === 230 ? '1-Phase, 230V AC' : '3-Phase, 415V AC';

  return {
    ups,
    battery,
    protectionSummary: `${sizing.recommendedBreakerAmps}A ${sizing.breakerType} (${phaseLabel})`,
    cableSummary: sizing.recommendedCableNote,
  };
}
