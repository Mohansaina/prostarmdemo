'use client';

import React, { useState } from 'react';
import {
  Cpu,
  Battery,
  ShieldCheck,
  FileDown,
  CheckCircle2,
  Cable,
  Sparkles,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { CatalogMatch } from '@/lib/prostarmCatalog';
import { BackupDurationHours, SizingInput, SizingResult } from '@/lib/sizingEngine';
import { generateProposalPdf } from '@/lib/pdfGenerator';
import { EngineeringDrawer } from './EngineeringDrawer';

interface SizingResultsPanelProps {
  input: SizingInput;
  sizing: SizingResult;
  catalog: CatalogMatch;
  onReset: () => void;
}

function formatBackupSummary(hours: BackupDurationHours): string {
  if (hours === 0.25) return '15 min';
  if (hours === 0.5) return '30 min';
  if (hours === 1) return '1 hr';
  return `${hours} hrs`;
}

export function SizingResultsPanel({
  input,
  sizing,
  catalog,
  onReset,
}: SizingResultsPanelProps) {
  const [downloadedFile, setDownloadedFile] = useState<string | null>(null);

  const handleDownloadPdf = () => {
    const fileName = generateProposalPdf(input, sizing, catalog);
    setDownloadedFile(fileName);
    window.setTimeout(() => {
      setDownloadedFile(null);
    }, 4500);
  };

  return (
    <section className="space-y-4">
      {/* Plain-English Summary Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs sm:text-sm text-slate-600">
          Recommended setup for{' '}
          <span className="font-bold text-[#002E5B]">
            {input.loadValue} {input.loadUnit}
          </span>{' '}
          with{' '}
          <span className="font-bold text-[#002E5B]">
            {formatBackupSummary(input.backupHours)}
          </span>{' '}
          backup ({input.batteryChemistry === 'LFP' ? 'Lithium-Ion LFP' : 'SMF VRLA'})
        </div>
        <span className="text-[11px] font-semibold text-[#0066B3] bg-[#0066B3]/8 px-2.5 py-1 rounded-full">
          {input.includeMargin ? 'Includes 25% Safety Buffer' : 'Exact Load (No Buffer)'}
        </span>
      </div>

      {/* Top KPI Strip (3 Crisp Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* KPI 1: Recommended UPS Rating */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#002E5B]" />
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              1. UPS Size Needed
            </span>
            <Cpu className="w-4 h-4 text-[#0066B3]" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[#002E5B]">
              {sizing.recommendedKVA}
            </span>
            <span className="text-sm font-bold text-[#0066B3]">kVA</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            {input.phase} ({sizing.voltageLine}V) • Calc {sizing.requiredKVA.toFixed(1)} kVA
          </p>
        </div>

        {/* KPI 2: Required Battery Bank */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#0066B3]" />
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              2. Battery Bank
            </span>
            <Battery className="w-4 h-4 text-[#0066B3]" />
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-xl sm:text-2xl font-extrabold font-mono text-[#002E5B]">
              {sizing.dcBusVoltage}V
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-xl sm:text-2xl font-extrabold font-mono text-[#0066B3]">
              {sizing.installedBankAh} Ah
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            <span className="font-semibold text-slate-700">
              {sizing.totalBatteryBlocks} blocks total
            </span>{' '}
            ({sizing.parallelStrings} × {sizing.blocksPerString} @ {sizing.selectedBlockAh}Ah)
          </p>
        </div>

        {/* KPI 3: Input Protection */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#FDE428]" />
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              3. Safety Breaker
            </span>
            <ShieldCheck className="w-4 h-4 text-[#0066B3]" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[#002E5B]">
              {sizing.recommendedBreakerAmps}A
            </span>
            <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-[#002E5B]/8 text-[#002E5B]">
              {sizing.breakerType}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            Protects input line ({sizing.fullLoadCurrent.toFixed(1)}A full load)
          </p>
        </div>
      </div>

      {sizing.exceedsSingleMax && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            Required capacity ({sizing.requiredKVA.toFixed(1)} kVA) exceeds a single 500 kVA unit. Consider parallel N+1 modular cabinets.
          </span>
        </div>
      )}

      {/* Prostarm Catalog Match Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-[#002E5B] to-[#004A8F] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#FDE428] text-[#002E5B]">
                <Sparkles className="w-3 h-3" />
                Best Prostarm Match
              </span>
              <span className="text-xs font-mono text-blue-100/90">
                SKU: {catalog.ups.skuCode}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mt-1.5">
              {catalog.ups.seriesName}
            </h3>
            <p className="text-xs text-blue-100/90 mt-0.5">
              {catalog.ups.topology} • {catalog.ups.powerFactorSpec} • {catalog.ups.efficiencySpec}
            </p>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* UPS Key Highlights */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Why This Fits Your Site
            </p>
            <ul className="space-y-2">
              {catalog.ups.keyHighlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                  <span className="mt-0.5 w-4 h-4 rounded-full bg-[#FDE428]/35 border border-[#FDE428] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-[#002E5B]" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Battery Bank & Switchgear Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100">
            <div className="rounded-xl bg-[#F4F7FA] border border-slate-200/70 p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#002E5B] mb-1">
                <Battery className="w-4 h-4 text-[#0066B3]" />
                {catalog.battery.productName}
              </div>
              <p className="text-xs font-semibold text-[#0066B3]">
                {catalog.battery.specSummary}
              </p>
              <p className="text-[11px] text-slate-600 mt-1">{catalog.battery.rackNote}</p>
            </div>

            <div className="rounded-xl bg-[#F4F7FA] border border-slate-200/70 p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#002E5B] mb-1">
                <Cable className="w-4 h-4 text-[#0066B3]" />
                Breaker &amp; Cable Recommendation
              </div>
              <p className="text-xs font-semibold text-[#0066B3]">
                {catalog.protectionSummary}
              </p>
              <p className="text-[11px] text-slate-600 mt-1">
                Cable: <span className="font-mono font-medium text-slate-800">{catalog.cableSummary}</span>
              </p>
            </div>
          </div>

          {/* CTA Action Bar */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Commonly Used In:</span>{' '}
              {catalog.ups.recommendedApplications}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-[#0066B3]/30 text-[#0066B3] hover:bg-[#0066B3]/5 font-semibold text-sm transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0066B3] hover:bg-[#002E5B] active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                Download PDF Proposal
              </button>
            </div>
          </div>

          {downloadedFile && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Proposal downloaded: <span className="font-mono font-semibold">{downloadedFile}</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Engineering Calculations Drawer */}
      <EngineeringDrawer input={input} sizing={sizing} />
    </section>
  );
}
