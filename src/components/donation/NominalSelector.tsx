'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { PRESET_NOMINALS } from '@/data/campaignContent';
import {
  formatRupiah,
  MIN_DONATION_AMOUNT,
  parseDigitsOnly,
} from '@/lib/format';

interface NominalSelectorProps {
  amount: number;
  selectedPreset: number | null;
  customInputText: string;
  touched: boolean;
  onSelectPreset: (value: number) => void;
  onCustomInputChange: (rawText: string, numericValue: number) => void;
  onBlurCustomInput: () => void;
}

export function NominalSelector({
  amount,
  selectedPreset,
  customInputText,
  touched,
  onSelectPreset,
  onCustomInputChange,
  onBlurCustomInput,
}: NominalSelectorProps) {
  const isAmountTooLow = touched && amount < MIN_DONATION_AMOUNT;
  const isAmountTooLarge = touched && !Number.isSafeInteger(amount);
  const amountError = isAmountTooLow
    ? `Nominal donasi minimal adalah ${formatRupiah(MIN_DONATION_AMOUNT)}.`
    : isAmountTooLarge ? 'Nominal terlalu besar. Masukkan nominal yang lebih kecil.' : '';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numeric = parseDigitsOnly(e.target.value);
    const formatted = numeric > 0 ? formatRupiah(numeric, false) : '';
    onCustomInputChange(formatted, numeric);
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#0F2747]">
          Pilih Nominal Sedekah
        </h2>
        <span className="text-xs text-slate-500">Min. Rp 10.000</span>
      </div>
      <p className="mt-0.5 text-xs text-slate-500">
        Pilih nominal cepat atau ketik nominal terbaik Anda
      </p>

      {/* Preset Grid */}
      <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {PRESET_NOMINALS.map((preset) => {
          const isActive = selectedPreset === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onSelectPreset(preset)}
              aria-pressed={isActive}
              className={`rounded-xl border px-3 py-3 text-center text-sm font-bold transition-all active:scale-[0.98] ${
                isActive
                  ? 'border-[#1554A8] bg-[#1554A8] text-white shadow-sm shadow-[#1554A8]/25'
                  : 'border-slate-200 bg-white text-[#0F2747] hover:border-[#1554A8]/50 hover:bg-[#F4F8FF]'
              }`}
            >
              <span
                className={`mr-1 text-xs font-medium ${
                  isActive ? 'text-blue-100' : 'text-slate-400'
                }`}
              >
                Rp
              </span>
              {formatRupiah(preset, false)}
            </button>
          );
        })}
      </div>

      {/* Custom Input */}
      <div className="mt-4">
        <label
          htmlFor="custom-nominal-input"
          className="block text-xs font-semibold text-slate-600"
        >
          Nominal lainnya
        </label>
        <div
          className={`mt-1.5 flex items-center rounded-xl border bg-white px-3.5 py-3 transition ${
            amountError
              ? 'border-rose-400 ring-2 ring-rose-100'
              : 'border-slate-200 focus-within:border-[#1554A8] focus-within:ring-2 focus-within:ring-[#1554A8]/15'
          }`}
        >
          <span className="text-sm font-bold text-[#1554A8]">Rp</span>
          <input
            id="custom-nominal-input"
            type="text"
            inputMode="numeric"
            value={customInputText}
            onChange={handleInputChange}
            onBlur={onBlurCustomInput}
            placeholder="Masukkan nominal (mis. 150.000)"
            aria-invalid={Boolean(amountError)}
            aria-describedby={amountError ? 'nominal-error' : undefined}
            className="ml-2.5 w-full bg-transparent text-base font-bold text-[#0F2747] placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        {/* Live Feedback / Error */}
        {amountError ? (
          <p id="nominal-error" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {amountError}
          </p>
        ) : (
          <p className="mt-1.5 text-xs text-slate-500">
            Total donasi dipilih:{' '}
            <span className="font-bold text-[#0F2747]">
              {formatRupiah(amount)}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
