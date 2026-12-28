'use client';

import React, { useState } from 'react';
import { ChevronDown, Calculator } from 'lucide-react';
import { SizingInput, SizingResult } from '@/lib/sizingEngine';

interface EngineeringDrawerProps {
  input: SizingInput;
  sizing: SizingResult;
}

export function EngineeringDrawer({ input, sizing }: EngineeringDrawerProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 transition cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#002E5B]/6 flex items-center justify-center">
            <Calculator className="w-4 h-4 text-[#0066B3]" />
          </div>
          <div>
            <span className="text-sm font-bold text-[#002E5B] block">
              View Engineering Calculations
            </span>
            <span className="text-[11px] text-slate-500">
              Deterministic kVA, Wh, DoD, DC Bus &amp; Full-Load Current breakdown
            </span>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Step 1: UPS kVA */}
            <div className="p-3 rounded-xl bg-[#F4F7FA] border border-slate-200/70 space-y-1">
              <div className="font-bold text-[#002E5B]">1. UPS Apparent Power (kVA)</div>
              <div className="font-mono text-slate-600">
                Active Load = {sizing.effectiveKW.toFixed(2)} kW
              </div>
              <div className="font-mono text-slate-600">
                Raw kVA = {input.loadUnit === 'kW' ? `${input.loadValue} / ${input.powerFactor}` : input.loadValue} ={' '}
                <span className="font-semibold text-[#0F172A]">{sizing.rawKVA.toFixed(2)} kVA</span>
              </div>
              <div className="font-mono text-slate-600">
                Margin ({sizing.marginMultiplier}×) ={' '}
                <span className="font-semibold text-[#0066B3]">{sizing.requiredKVA.toFixed(2)} kVA</span>
              </div>
              <div className="font-mono text-[#002E5B] font-semibold">
                → Standard UPS Rating: {sizing.recommendedKVA} kVA
              </div>
            </div>

            {/* Step 2: Battery Bank */}
            <div className="p-3 rounded-xl bg-[#F4F7FA] border border-slate-200/70 space-y-1">
              <div className="font-bold text-[#002E5B]">2. Battery Bank Autonomy (Ah)</div>
              <div className="font-mono text-slate-600">
                Energy = {sizing.effectiveKW.toFixed(2)} kW × 1000 × {input.backupHours}h ={' '}
                <span className="font-semibold text-[#0F172A]">{sizing.requiredWh.toLocaleString()} Wh</span>
              </div>
              <div className="font-mono text-slate-600">
                DC Bus = {sizing.dcBusVoltage}V ({sizing.blocksPerString}×12V) • η = 0.92 • DoD ={' '}
                {(sizing.depthOfDischarge * 100).toFixed(0)}%
              </div>
              <div className="font-mono text-slate-600">
                Required Ah = {sizing.requiredWh} / ({sizing.dcBusVoltage} × 0.92 × {sizing.depthOfDischarge}) ={' '}
                <span className="font-semibold text-[#0066B3]">{sizing.requiredAh} Ah</span>
              </div>
              <div className="font-mono text-[#002E5B] font-semibold">
                → Selected: {sizing.parallelStrings} string(s) × {sizing.selectedBlockAh} Ah ({sizing.totalBatteryBlocks} blocks)
              </div>
            </div>
          </div>

          {/* Step 3: Input Current & Breaker */}
          <div className="p-3 rounded-xl bg-[#F4F7FA] border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="font-bold text-[#002E5B]">3. AC Input Current &amp; Protection</div>
              <div className="font-mono text-slate-600">
                I_fl = ({sizing.recommendedKVA} × 1000) /{' '}
                {input.phase === '1-Phase' ? '230V' : '(√3 × 415V)'} ={' '}
                <span className="font-semibold text-[#0F172A]">{sizing.fullLoadCurrent.toFixed(2)} A</span>
              </div>
            </div>
            <div className="font-mono text-[#002E5B] font-semibold sm:text-right">
              1.25 × I_fl = {sizing.protectionAmpsRaw.toFixed(1)} A →{' '}
              <span className="text-[#0066B3]">
                {sizing.recommendedBreakerAmps}A {sizing.breakerType}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
