import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CatalogMatch } from './prostarmCatalog';
import { BackupDurationHours, SizingInput, SizingResult } from './sizingEngine';

function formatBackupLabel(hours: BackupDurationHours): string {
  if (hours === 0.25) return '15 Minutes';
  if (hours === 0.5) return '30 Minutes';
  if (hours === 1) return '1 Hour';
  return `${hours} Hours`;
}

function generateQuoteRef(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `PS-2026-${randomDigits}`;
}

export function generateProposalPdf(
  input: SizingInput,
  sizing: SizingResult,
  catalog: CatalogMatch
): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const quoteRef = generateQuoteRef();
  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const clientDisplay = input.clientName.trim() || 'Valued Enterprise Client';

  // Header Bar — Prostarm Deep Navy (#002E5B)
  doc.setFillColor(0, 46, 91);
  doc.rect(0, 0, pageWidth, 30, 'F');

  // Highlight Yellow (#FDE428) accent strip
  doc.setFillColor(253, 228, 40);
  doc.rect(0, 30, pageWidth, 1.8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Prostarm Info Systems Ltd.', margin, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(219, 234, 254);
  doc.text('Preliminary Power Solution Proposal', margin, 21);

  // Right-aligned Quote Reference & Date in Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(253, 228, 40);
  doc.text(`Ref: ${quoteRef}`, pageWidth - margin, 13, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(226, 232, 240);
  doc.text(`Date: ${dateStr}`, pageWidth - margin, 20, { align: 'right' });

  // Metadata Box
  let y = 40;
  doc.setFillColor(244, 247, 250);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 19, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('CLIENT / PROJECT', margin + 5, y + 6.5);
  doc.text('RECOMMENDED SYSTEM', pageWidth - margin - 5, y + 6.5, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(clientDisplay, margin + 5, y + 13.5, { maxWidth: contentWidth * 0.46 });
  doc.setTextColor(0, 102, 179);
  doc.text(
    `${sizing.recommendedKVA} kVA - ${catalog.ups.seriesName}`,
    pageWidth - margin - 5,
    y + 13.5,
    { align: 'right' }
  );

  // Section 1: Client Requirement Summary
  y += 26;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(0, 46, 91);
  doc.text('1. Client Requirement Summary', margin, y);

  autoTable(doc, {
    startY: y + 3,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 3,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
    },
    headStyles: {
      fillColor: [0, 102, 179],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    head: [['Parameter', 'Specified Value', 'Engineering Basis', 'Computed Value']],
    body: [
      [
        'Connected Load',
        `${input.loadValue} ${input.loadUnit}`,
        'Effective Active Load (kW)',
        `${sizing.effectiveKW.toFixed(2)} kW`,
      ],
      [
        'Load Power Factor',
        input.powerFactor.toFixed(1),
        'Nominal Apparent Load',
        `${sizing.rawKVA.toFixed(2)} kVA`,
      ],
      [
        'Phase Configuration',
        `${input.phase} (${sizing.voltageLine}V AC)`,
        'Engineering Headroom',
        input.includeMargin ? '125% Standard Margin' : '100% (No Margin)',
      ],
      [
        'Required Backup Time',
        formatBackupLabel(input.backupHours),
        'Required Energy Storage',
        `${(sizing.requiredWh / 1000).toFixed(2)} kWh (${sizing.requiredWh.toLocaleString()} Wh)`,
      ],
      [
        'Battery Chemistry',
        catalog.battery.chemistryLabel,
        'Design DoD & Inverter Eff.',
        `${(sizing.depthOfDischarge * 100).toFixed(0)}% DoD / ${(sizing.inverterEfficiency * 100).toFixed(0)}% Eff.`,
      ],
    ],
  });

  // Section 2: Recommended Hardware Schedule
  const afterTable1Y = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 55;
  const sec2Y = afterTable1Y + 10;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(0, 46, 91);
  doc.text('2. Recommended Hardware Schedule', margin, sec2Y);

  autoTable(doc, {
    startY: sec2Y + 3,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 3.5,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
    },
    headStyles: {
      fillColor: [0, 46, 91],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 36 },
      1: { cellWidth: 46 },
    },
    head: [['Subsystem', 'Prostarm Series / SKU', 'Technical Specification & Configuration']],
    body: [
      [
        'Online UPS System',
        `${catalog.ups.seriesName}\n(${catalog.ups.skuCode})`,
        `Rated ${sizing.recommendedKVA} kVA (${catalog.ups.powerFactorSpec})\n${catalog.ups.topology} • ${catalog.ups.efficiencySpec}`,
      ],
      [
        'Battery Bank',
        catalog.battery.productName,
        `${catalog.battery.specSummary}\n${catalog.battery.rackNote}`,
      ],
      [
        'Input Protection & Cabling',
        `${sizing.recommendedBreakerAmps}A ${sizing.breakerType}`,
        `Full Load Current: ${sizing.fullLoadCurrent.toFixed(1)} A (1.25× Sized: ${sizing.protectionAmpsRaw.toFixed(1)} A)\nRecommended Cable: ${sizing.recommendedCableNote}`,
      ],
    ],
  });

  // Section 3: Key Engineering Assumptions & Disclaimer
  const afterTable2Y = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? sec2Y + 60;
  const sec3Y = afterTable2Y + 10;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(0, 46, 91);
  doc.text('3. Key Engineering Assumptions & Disclaimer', margin, sec3Y);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, sec3Y + 3, contentWidth, 34, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const assumptions = [
    `• Required UPS capacity (${sizing.requiredKVA.toFixed(2)} kVA) rounded up to nearest standard commercial rating (${sizing.recommendedKVA} kVA).`,
    `• DC Bus configured at ${sizing.dcBusVoltage}V (${sizing.blocksPerString} x 12V-eq blocks/string); Battery Ah sized at 92% inverter efficiency & ${(sizing.depthOfDischarge * 100).toFixed(0)}% DoD.`,
    `• Input switchgear sized at 1.25x full-load current (${sizing.fullLoadCurrent.toFixed(1)} A) per standard industrial electrical practice.`,
    '• Preliminary sizing based on 125% headroom and standard efficiency factors. Final commercial quote subject to site survey.',
  ];

  let bulletY = sec3Y + 9;
  for (const line of assumptions) {
    const wrappedLines = doc.splitTextToSize(line, contentWidth - 8) as string[];
    doc.text(wrappedLines, margin + 4, bulletY);
    bulletY += wrappedLines.length * 4.4 + 1.2;
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 12;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Prostarm Info Systems Ltd. • Power Redefined', margin, footerY);
  doc.text(`Generated via Prostarm Instant Sizing Engine • ${quoteRef}`, pageWidth - margin, footerY, {
    align: 'right',
  });

  const safeClientSlug = clientDisplay
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const fileName = `Prostarm-Proposal-${safeClientSlug || 'Sizing'}-${quoteRef}.pdf`;
  doc.save(fileName);
  return fileName;
}
