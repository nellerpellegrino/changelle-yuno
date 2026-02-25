import { useState, useCallback } from 'react';
import type { CountryCode, ProductCategory, CustomerType, VatCalculationRequest } from '../types';
import { COUNTRY_FLAGS, COUNTRY_NAMES, CATEGORY_LABELS } from '../types';
import { validateVatId } from '../lib/api';

const COUNTRIES: CountryCode[] = ['ES', 'DE', 'FR', 'IT', 'NL', 'PT', 'BE', 'AT', 'IE', 'PL', 'SE', 'FI'];
const CATEGORIES: ProductCategory[] = ['clothing', 'childrens_clothing', 'luxury_goods'];

interface Props {
  onCalculate: (request: VatCalculationRequest) => void;
  loading: boolean;
}

const inputClass = "w-full rounded-lg bg-dark-bg/80 border border-neon-cyan/15 px-3 py-2.5 text-sm text-gray-100 font-mono focus:ring-1 focus:ring-neon-cyan/50 focus:border-neon-cyan/40 focus:outline-none placeholder-gray-600 transition-all";
const labelClass = "block text-xs font-medium text-neon-cyan/70 mb-1.5 uppercase tracking-wider";

export function VatCalculatorForm({ onCalculate, loading }: Props) {
  const [country, setCountry] = useState<CountryCode>('DE');
  const [amount, setAmount] = useState('100');
  const [category, setCategory] = useState<ProductCategory>('clothing');
  const [customerType, setCustomerType] = useState<CustomerType>('B2C');
  const [vatId, setVatId] = useState('');
  const [vatIdStatus, setVatIdStatus] = useState<{ valid: boolean; message: string } | null>(null);
  const [amountError, setAmountError] = useState('');

  const handleVatIdBlur = useCallback(async () => {
    if (!vatId.trim()) {
      setVatIdStatus(null);
      return;
    }
    try {
      const result = await validateVatId(vatId.trim(), country);
      setVatIdStatus({ valid: result.valid, message: result.message });
    } catch {
      setVatIdStatus({ valid: false, message: 'Could not validate' });
    }
  }, [vatId, country]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      setAmountError('Enter a positive amount');
      return;
    }
    if (num > 1_000_000) {
      setAmountError('Amount too large (max 1,000,000)');
      return;
    }
    setAmountError('');

    const request: VatCalculationRequest = {
      customerCountry: country,
      productAmount: num,
      productCategory: category,
      customerType,
    };
    if (customerType === 'B2B' && vatId.trim()) {
      request.vatId = vatId.trim();
    }
    onCalculate(request);
  };

  return (
    <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 neon-border">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-1 h-5 bg-gradient-to-b from-neon-cyan to-neon-purple rounded-full" />
        <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-gray-200">Calculate VAT</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Destination</label>
          <select
            value={country}
            onChange={(e) => { setCountry(e.target.value as CountryCode); setVatIdStatus(null); }}
            className={inputClass}
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>{COUNTRY_FLAGS[c]} {COUNTRY_NAMES[c]} ({c})</option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Amount (EUR)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neon-cyan/40 text-sm font-mono">&euro;</span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); setAmountError(''); }}
              className={`${inputClass} pl-7 ${amountError ? '!border-neon-pink/50' : ''}`}
              placeholder="100.00"
            />
          </div>
          {amountError && <p className="text-xs text-neon-pink mt-1 font-mono">{amountError}</p>}
        </div>

        <div>
          <label className={labelClass}>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProductCategory)}
            className={inputClass}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Customer Type</label>
          <div className="flex rounded-lg overflow-hidden border border-neon-cyan/15">
            {(['B2C', 'B2B'] as CustomerType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => { setCustomerType(t); setVatId(''); setVatIdStatus(null); }}
                className={`flex-1 py-2.5 text-sm font-bold tracking-wider transition-all ${
                  customerType === t
                    ? 'bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 text-neon-cyan shadow-[inset_0_0_20px_rgba(0,240,255,0.1)]'
                    : 'bg-dark-bg/50 text-gray-500 hover:text-gray-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {customerType === 'B2B' && (
        <div className="mt-4 animate-fade-in">
          <label className={labelClass}>
            VAT ID <span className="text-gray-600 font-normal normal-case">(optional)</span>
          </label>
          <input
            type="text"
            value={vatId}
            onChange={(e) => { setVatId(e.target.value); setVatIdStatus(null); }}
            onBlur={handleVatIdBlur}
            className={`${inputClass} ${
              vatIdStatus ? (vatIdStatus.valid ? '!border-neon-green/40' : '!border-neon-pink/40') : ''
            }`}
            placeholder={`e.g. ${country}123456789`}
          />
          {vatIdStatus && (
            <p className={`text-xs mt-1.5 font-mono ${vatIdStatus.valid ? 'text-neon-green' : 'text-neon-pink'}`}>
              {vatIdStatus.valid ? '\u2713' : '\u2717'} {vatIdStatus.message}
            </p>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-6 w-full py-3 px-4 rounded-lg text-sm font-bold uppercase tracking-[0.15em] transition-all
          bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20
          border border-neon-cyan/30
          text-neon-cyan
          hover:from-neon-cyan/30 hover:to-neon-purple/30
          hover:shadow-[0_0_30px_rgba(0,240,255,0.2)]
          hover:border-neon-cyan/50
          active:scale-[0.98]
          disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" />
            Processing...
          </span>
        ) : (
          'Calculate VAT'
        )}
      </button>
    </form>
  );
}
