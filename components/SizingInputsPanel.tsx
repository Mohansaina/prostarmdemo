'use client';

import React from 'react';
import {
  Building2,
  Zap,
  Gauge,
  Clock,
  BatteryCharging,
  ShieldCheck,
} from 'lucide-react';
import {
  BackupDurationHours,
  BatteryChemistry,
  LoadUnit,
  PhaseConfig,
  PowerFactor,
  SizingInput,
} from '@/lib/sizingEngine';

interface SizingInputsPanelProps {
  input: SizingInput;
  onChange: (updated: Partial<SizingInput>) => void;
}

const POWER_FACTORS: { value: PowerFactor; hint: string }[] = [
  { value: 0.8, hint: 'Standard' },
  { value: 0.9, hint: 'Modern IT' },
  { value: 1.0, hint: 'Unity' },
];

const BACKUP_OPTIONS: { label: string; value: BackupDurationHours }[] = [
  { label: '15 min', value: 0.25 },
  { label: '30 min', value: 0.5 },
  { label: '1 hr', value: 1 },
  { label: '2 hrs', value: 2 },
  { label: '4 hrs', value: 4 },
];

export function SizingInputsPanel({ input, onChange }: SizingInputsPanelProps) {
  const sliderMax = 400;
  const sliderPercent = Math.min(100, Math.max(0, (input.loadValue / sliderMax) * 100));

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-lg font-bold text-[#002E5B] tracking-tight">
          Tell Us About Your Power Need
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Fill in 3 quick steps — recommendations update automatically.
        </p>
      </div>

      {/* STEP 1: Project & Power Load */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-[#002E5B] text-white text-xs font-bold flex items-center justify-center shrink-0">
            1
          </span>
          <h3 className="text-sm font-bold text-[#002E5B]">
            Project &amp; Equipment Load
          </h3>
        </div>

        {/* Client / Project Name */}
        <div>
          <label
            htmlFor="clientName"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
          >
            <Building2 className="w-3.5 h-3.5 text-[#0066B3]" />
            Client or Project Name{' '}
            <span className="text-slate-400 font-normal">(shows on PDF)</span>
          </label>
          <input
            id="clientName"
            type="text"
            value={input.clientName}
            onChange={(e) => onChange({ clientName: e.target.value })}
            placeholder="e.g., Apex Hospital — Mumbai"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066B3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066B3]/15 transition"
          />
        </div>

        {/* Load Slider + Input */}
        <div className="rounded-xl bg-[#F4F7FA] border border-slate-200/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <label
              htmlFor="loadValue"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <Zap className="w-3.5 h-3.5 text-[#0066B3]" />
              Total Connected Load
            </label>

            {/* Unit Toggle */}
            <div className="inline-flex rounded-lg bg-slate-200/80 p-0.5">
              {(['kW', 'kVA'] as LoadUnit[]).map((unit) => {
                const active = input.loadUnit === unit;
                return (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => onChange({ loadUnit: unit })}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-[#0066B3] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#002E5B]'
                    }`}
                  >
                    {unit}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="text-[11px] text-slate-500 mb-3">
            Combined power draw of all machines/servers you want to protect.
          </p>

          <div className="flex items-center gap-3 mb-3">
            <div className="relative flex-1">
              <input
                id="loadValue"
                type="number"
                min={1}
                max={500}
                step={1}
                value={input.loadValue}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  onChange({
                    loadValue: Number.isNaN(val) ? 1 : Math.max(1, Math.min(500, val)),
                  });
                }}
                className="w-full rounded-xl border border-slate-200 bg-white pl-3.5 pr-14 py-2.5 text-xl font-bold font-mono text-[#002E5B] focus:border-[#0066B3] focus:outline-none focus:ring-2 focus:ring-[#0066B3]/15"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                {input.loadUnit}
              </span>
            </div>
          </div>

          <input
            type="range"
            aria-label="Load value slider"
            min={1}
            max={sliderMax}
            step={1}
            value={Math.min(sliderMax, input.loadValue)}
            onChange={(e) => onChange({ loadValue: Number(e.target.value) })}
            style={{
              background: `linear-gradient(to right, #0066B3 0%, #0066B3 ${sliderPercent}%, #CBD5E1 ${sliderPercent}%, #CBD5E1 100%)`,
            }}
            className="w-full prostarm-slider cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1.5">
            <span>1 {input.loadUnit}</span>
            <span>100 {input.loadUnit}</span>
            <span>250 {input.loadUnit}</span>
            <span>400+ {input.loadUnit}</span>
          </div>
        </div>
      </div>

      {/* STEP 2: Backup Duration & Battery Type */}
      <div className="space-y-4 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-[#002E5B] text-white text-xs font-bold flex items-center justify-center shrink-0">
            2
          </span>
          <h3 className="text-sm font-bold text-[#002E5B]">
            Backup Runtime &amp; Battery Type
          </h3>
        </div>

        {/* Required Backup Time */}
        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
            <Clock className="w-3.5 h-3.5 text-[#0066B3]" />
            How long should the backup last?
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 bg-slate-100 p-1 rounded-xl">
            {BACKUP_OPTIONS.map((opt) => {
              const active = input.backupHours === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onChange({ backupHours: opt.value })}
                  className={`py-2.5 px-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#0066B3] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white/80 hover:text-[#002E5B]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Battery Chemistry */}
        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
            <BatteryCharging className="w-3.5 h-3.5 text-[#0066B3]" />
            Choose Battery Technology
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(
              [
                {
                  value: 'SMF',
                  title: 'SMF / VRLA (Lead-Acid)',
                  sub: 'Lower upfront cost • Proven standard',
                },
                {
                  value: 'LFP',
                  title: 'Lithium-Ion (LFP)',
                  sub: 'Compact footprint • 2×–3× longer life',
                },
              ] as { value: BatteryChemistry; title: string; sub: string }[]
            ).map((chem) => {
              const active = input.batteryChemistry === chem.value;
              return (
                <button
                  key={chem.value}
                  type="button"
                  onClick={() => onChange({ batteryChemistry: chem.value })}
                  className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                    active
                      ? 'border-[#0066B3] bg-[#0066B3]/5 ring-1 ring-[#0066B3]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold ${
                        active ? 'text-[#002E5B]' : 'text-slate-700'
                      }`}
                    >
                      {chem.title}
                    </span>
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        active ? 'bg-[#0066B3]' : 'bg-slate-200'
                      }`}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{chem.sub}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* STEP 3: Electrical Setup & Safety Margin */}
      <div className="space-y-4 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-[#002E5B] text-white text-xs font-bold flex items-center justify-center shrink-0">
            3
          </span>
          <h3 className="text-sm font-bold text-[#002E5B]">
            Electrical Supply &amp; Safety Margin
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Power Factor */}
          <div>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
              <Gauge className="w-3.5 h-3.5 text-[#0066B3]" />
              Power Factor (PF)
            </span>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {POWER_FACTORS.map((pf) => {
                const active = input.powerFactor === pf.value;
                return (
                  <button
                    key={pf.value}
                    type="button"
                    onClick={() => onChange({ powerFactor: pf.value })}
                    className={`py-2 px-1 rounded-lg transition cursor-pointer flex flex-col items-center ${
                      active
                        ? 'bg-[#0066B3] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white/80 hover:text-[#002E5B]'
                    }`}
                  >
                    <span className="text-xs font-bold font-mono">{pf.value.toFixed(1)}</span>
                    <span
                      className={`text-[10px] ${
                        active ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {pf.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Phase Config */}
          <div>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
              <Zap className="w-3.5 h-3.5 text-[#0066B3]" />
              Building Power Supply
            </span>
            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(
                [
                  { label: '1-Phase', sub: '230V', value: '1-Phase' },
                  { label: '3-Phase', sub: '415V', value: '3-Phase' },
                ] as { label: string; sub: string; value: PhaseConfig }[]
              ).map((opt) => {
                const active = input.phase === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange({ phase: opt.value })}
                    className={`py-2 px-2 rounded-lg transition cursor-pointer flex flex-col items-center ${
                      active
                        ? 'bg-[#0066B3] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white/80 hover:text-[#002E5B]'
                    }`}
                  >
                    <span className="text-xs font-bold">{opt.label}</span>
                    <span
                      className={`text-[10px] ${
                        active ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Safety Headroom Toggle */}
        <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-[#F4F7FA]/70 hover:bg-[#F4F7FA] transition cursor-pointer">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#0066B3] mt-0.5 shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs sm:text-sm font-semibold text-[#002E5B]">
                  Include 125% Standard Engineering Margin
                </span>
                {input.includeMargin && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#FDE428] text-[#002E5B]">
                    RECOMMENDED
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Adds a 25% safety buffer so the UPS isn&apos;t overloaded during startup spikes.
              </p>
            </div>
          </div>
          <div className="relative inline-flex items-center shrink-0">
            <input
              type="checkbox"
              checked={input.includeMargin}
              onChange={(e) => onChange({ includeMargin: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#0066B3]/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0066B3]" />
          </div>
        </label>
      </div>
    </section>
  );
}
