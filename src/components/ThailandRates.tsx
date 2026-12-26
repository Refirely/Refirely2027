import React from 'react';

export function ThailandRates({countryId}:{countryId:string}) {
  if (countryId !== 'thailand') return null;
  return <p className="text-xs leading-relaxed text-slate-700">
    The European Central Bank provides the underlying{' '}
    <a className="underline text-teal-800" href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" target="_blank" rel="noopener noreferrer">exchange rates free of charge</a>.
    ReFIREly calculated and rounded the conversions in this guide.
  </p>;
}
