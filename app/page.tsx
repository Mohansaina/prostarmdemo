'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import { SlidersHorizontal, Zap } from 'lucide-react';
import { calculateSizing, SizingInput } from '@/lib/sizingEngine';
import { matchProstarmCatalog } from '@/lib/prostarmCatalog';
import { SizingInputsPanel } from '@/components/SizingInputsPanel';
import { SizingResultsPanel } from '@/components/SizingResultsPanel';

interface PresetOption {
  id: string;
  label: string;
  tag: string;
  values: Partial<SizingInput>;
}

const PRESETS: PresetOption[] = [
  {
    id: 'small-office',
    label: 'Small Office (10 kW • 1 hr)',
    tag: 'Branch / Edge IT',
    values: {
      clientName: 'Metro Corporate Office',
      loadValue: 10,
      loadUnit: 'kW',
      powerFactor: 0.8,
      phase: '1-Phase',
      backupHours: 1,
      includeMargin: true,
    },
  },
  {
    id: 'hospital-lab',
    label: 'Hospital / Lab (25 kW • 2 hrs)',
    tag: 'Critical Healthcare',
    values: {
      clientName: 'Apex Hospital — Mumbai',
      loadValue: 25,
      loadUnit: 'kW',
      powerFactor: 0.8,
      phase: '3-Phase',
      backupHours: 2,
      includeMargin: true,
    },
  },
  {
    id: 'data-center',
    label: 'Data Center (80 kW • 30 min)',
    tag: 'High Availability',
    values: {
      clientName: 'CoreEdge Data Center',
      loadValue: 80,
      loadUnit: 'kW',
      powerFactor: 0.9,
      phase: '3-Phase',
      backupHours: 0.5,
      includeMargin: true,
    },
  },
  {
    id: 'industrial-load',
    label: 'Industrial Load (150 kW • 1 hr)',
    tag: 'Heavy Process',
    values: {
      clientName: 'Precision Auto Plant',
      loadValue: 150,
      loadUnit: 'kW',
      powerFactor: 0.8,
      phase: '3-Phase',
      backupHours: 1,
      includeMargin: true,
    },
  },
];

const INITIAL_INPUT: SizingInput = {
  clientName: '',
  loadValue: 25,
  loadUnit: 'kW',
  powerFactor: 0.8,
  phase: '3-Phase',
  backupHours: 2,
  batteryChemistry: 'SMF',
  includeMargin: true,
};

const emptySubscribe = () => () => {};

export default function HomePage() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [input, setInput] = useState<SizingInput>(INITIAL_INPUT);

  const handleInputChange = (updated: Partial<SizingInput>) => {
    setInput((prev) => ({ ...prev, ...updated }));
  };

  const applyPreset = (preset: PresetOption) => {
    setInput((prev) => ({
      ...prev,
      ...preset.values,
    }));
  };

  const handleReset = () => {
    setInput(INITIAL_INPUT);
  };

  const sizing = useMemo(() => calculateSizing(input), [input]);
  const catalog = useMemo(
    () => matchProstarmCatalog(sizing, input.batteryChemistry),
    [sizing, input.batteryChemistry]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-[#0F172A]">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200/90 sticky top-0 z-30 shadow-[0_1px_3px_rgba(0,46,91,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="shrink-0 bg-white rounded-lg border border-slate-100 px-2.5 py-1 shadow-2xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/prostarm-logo.png"
                alt="Prostarm Power Redefined"
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </div>
            <div className="h-6 w-px bg-slate-200 hidden sm:block" />
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-bold text-[#002E5B] tracking-tight truncate">
                Instant Power Solution Quoter
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Prostarm Info Systems Ltd. • Automated UPS, Battery &amp; Switchgear Sizing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#002E5B]/5 text-[#002E5B] border border-[#002E5B]/15">
              <span className="w-2 h-2 rounded-full bg-[#FDE428] ring-2 ring-[#002E5B]/25" />
              Interactive Prototype • Sample SKU Mapping
            </span>
          </div>
        </div>
      </header>

      {/* Industrial Navy Hero Strip + Quick-Preset Pills */}
      <div className="bg-gradient-to-r from-[#001F3F] via-[#002E5B] to-[#003F7D] text-white border-b border-[#001833]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FDE428] mb-1">
                <Zap className="w-3.5 h-3.5" />
                Prostarm Engineering Sizing Engine
              </div>
              <p className="text-sm sm:text-base text-blue-100/95 max-w-2xl">
                Configure your critical load profile below or pick a quick preset to generate an instant Prostarm UPS, battery bank, and protection schedule.
              </p>
            </div>
          </div>

          {/* Quick-Preset Pills */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2 border-t border-white/10">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-200 shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#FDE428]" />
              Quick Presets:
            </div>
            {isClient ? (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                {PRESETS.map((preset) => {
                  const isSelected =
                    input.loadValue === preset.values.loadValue &&
                    input.loadUnit === preset.values.loadUnit &&
                    input.backupHours === preset.values.backupHours &&
                    input.phase === preset.values.phase;

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer border ${
                        isSelected
                          ? 'bg-[#FDE428] text-[#002E5B] border-[#FDE428] shadow-sm'
                          : 'bg-[#0066B3]/90 text-white border-[#0077CC] hover:bg-[#0066B3]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="h-9 flex items-center gap-2">
                <div className="h-8 w-44 rounded-lg bg-white/10 animate-pulse" />
                <div className="h-8 w-48 rounded-lg bg-white/10 animate-pulse hidden sm:block" />
                <div className="h-8 w-44 rounded-lg bg-white/10 animate-pulse hidden md:block" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Two-Column Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {isClient ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Client & Load Inputs */}
            <div className="lg:col-span-5">
              <SizingInputsPanel input={input} onChange={handleInputChange} />
            </div>

            {/* Right Column: Real-Time Sizing Results & Product Mapping */}
            <div className="lg:col-span-7">
              <SizingResultsPanel
                input={input}
                sizing={sizing}
                catalog={catalog}
                onReset={handleReset}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 h-[540px] rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="h-28 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
                <div className="h-28 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
                <div className="h-28 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
              </div>
              <div className="h-[360px] rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
            </div>
          </div>
        )}
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-slate-200/80 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-medium text-[#002E5B]">
            Prostarm Info Systems Ltd. — Instant Sizing &amp; Proposal Engine
          </span>
          <span>Preliminary engineering tool • Final commercial offer subject to site survey</span>
        </div>
      </footer>
    </div>
  );
}
