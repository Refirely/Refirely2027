import React from 'react';
import { Country } from '../types';
import {
  BuyerNationalityId,
  GLOBAL_NEUTRAL_ID,
  UNSET_NATIONALITY_SENTINEL,
  buildAllCountryNationalityOptions,
  getBuyerNationalityDossierBundle,
  getDisplayNationalityName,
  isGlobalNeutralOrUnset,
  normalizeNationalitySelection,
} from '../data/buyerNationalityProfiles';
import { resolveEmbassyHelpForNationality } from '../data/countryEmergencyHelp';
import { getCorridorReceptionNote } from '../data/countryExpatReception';
import {
  UserCheck,
  Globe,
  ExternalLink,
  AlertTriangle,
  FileDown,
  Building2,
  Coins,
  ShieldCheck,
  Info,
  ArrowRight,
} from 'lucide-react';

interface CountryCustomisedForYouTabProps {
  country: Country;
  selectedNationality: BuyerNationalityId;
  onChangeNationality: (id: BuyerNationalityId) => void;
  onOpenPdfModal: () => void;
  savedPassportNationality?: string;
  savedResidenceCountry?: string;
  isOwnerAdmin?: boolean;
  isAuthenticated?: boolean;
  countries?: Country[];
  onOpenDashboard?: () => void;
  onOpenSignIn?: () => void;
}

export const CountryCustomisedForYouTab: React.FC<CountryCustomisedForYouTabProps> = ({
  country,
  selectedNationality,
  onChangeNationality,
  onOpenPdfModal,
  savedPassportNationality,
  savedResidenceCountry,
  isOwnerAdmin = false,
  isAuthenticated = false,
  countries = [],
  onOpenDashboard,
  onOpenSignIn,
}) => {
  const savedNationalityRaw = (savedPassportNationality || savedResidenceCountry || '').trim();
  const savedNationalityNormalized = savedNationalityRaw
    ? normalizeNationalitySelection(savedNationalityRaw)
    : '';
  const savedNationalityLabel = savedNationalityRaw
    ? getDisplayNationalityName(savedNationalityRaw)
    : '';

  const isUnsetSelected = selectedNationality === UNSET_NATIONALITY_SENTINEL;
  const isNeutralSelected =
    selectedNationality === GLOBAL_NEUTRAL_ID || !selectedNationality;
  const activeCountryName = isGlobalNeutralOrUnset(selectedNationality)
    ? ''
    : getDisplayNationalityName(selectedNationality);

  const bundle = activeCountryName
    ? getBuyerNationalityDossierBundle(country, selectedNationality)
    : null;

  const embassyContact = activeCountryName
    ? resolveEmbassyHelpForNationality(country, activeCountryName)
    : null;

  const corridorReception = activeCountryName
    ? getCorridorReceptionNote(country, activeCountryName)
    : null;

  // Regular users get strictly 2 options: Global Neutral and Your Nationality.
  // Admin / Commercial users can pick Global Neutral or ANY country from the directory.
  const dropdownOptions = isOwnerAdmin
    ? buildAllCountryNationalityOptions(countries)
    : [
        { id: GLOBAL_NEUTRAL_ID, label: 'Global Neutral (None Selected)' },
        savedNationalityLabel
          ? {
              id: savedNationalityNormalized,
              label: `Your Nationality (${savedNationalityLabel})`,
            }
          : {
              id: UNSET_NATIONALITY_SENTINEL,
              label: 'Your Nationality (Not set yet)',
            },
      ];

  const selectValue = isOwnerAdmin
    ? isNeutralSelected
      ? GLOBAL_NEUTRAL_ID
      : selectedNationality
    : isUnsetSelected
    ? UNSET_NATIONALITY_SENTINEL
    : isNeutralSelected
    ? GLOBAL_NEUTRAL_ID
    : savedNationalityLabel
    ? savedNationalityNormalized
    : UNSET_NATIONALITY_SENTINEL;

  return (
    <div className="space-y-6">
      {/* Header & Selector */}
      <div className="relative overflow-hidden bg-white rounded-3xl border border-violet-200/90 p-6 sm:p-8 shadow-sm">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-500 via-indigo-500 to-teal-500" />
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-700">
              <UserCheck className="w-3.5 h-3.5" />
              Customised Chapter · Matches PDF Chapter 18D
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Customised for You: Nationality &amp; {country.name} Brief
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Country facts in the main dossier stay global and nationality-neutral by default.
              {isOwnerAdmin
                ? ` Choose Global Neutral or any target country below to preview and export Chapter 18D for ${country.name}.`
                : ` Switch to Your Nationality to include your Embassy contacts, host-country reception, and any supported home-country rules for ${country.name}.`}
            </p>
          </div>

          <div className="shrink-0 w-full lg:w-80 space-y-2.5">
            <label
              htmlFor="buyer-nationality-select"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-600"
            >
              {isOwnerAdmin ? 'Edition / Target Nationality (Admin)' : 'Reader Nationality'}
            </label>
            <select
              id="buyer-nationality-select"
              value={selectValue}
              onChange={e => onChangeNationality(e.target.value)}
              className="w-full rounded-xl border border-violet-300 bg-violet-50/40 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {dropdownOptions.map(opt => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onOpenPdfModal}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              {activeCountryName
                ? `Open PDF Edition (${activeCountryName})`
                : 'Open PDF Edition (Global Neutral)'}
            </button>
          </div>
        </div>
      </div>

      {/* Global Neutral State */}
      {isNeutralSelected && !isUnsetSelected && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-700 shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold text-slate-900">
                Global Neutral Mode (Chapter 18D Excluded)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                No home-country tax, currency, remittance, or passport assumptions are included in
                this dossier or its PDF export. Chapter 18D remains unchecked until a nationality is
                selected above.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Unset Nationality Prompt (Regular User clicked "Your Nationality" without saving one) */}
      {(isUnsetSelected || (!isOwnerAdmin && !isNeutralSelected && !activeCountryName)) && (
        <div className="bg-white rounded-3xl border border-amber-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 shrink-0">
              <Info className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-extrabold text-slate-900">
                Add Your Nationality to Unlock Chapter 18D
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                We don&apos;t have your country details yet. Once you add your nationality in your
                Dashboard / Digital Passport, we will automatically include your embassy contacts,
                host-country reception notes, and any supported home-country rules for{' '}
                {country.name}. Chapter 18D stays unchecked until then.
              </p>
              <div className="pt-1 flex flex-wrap gap-2.5">
                {isAuthenticated ? (
                  onOpenDashboard && (
                    <button
                      type="button"
                      onClick={onOpenDashboard}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>Add Nationality in Dashboard</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )
                ) : (
                  onOpenSignIn && (
                    <button
                      type="button"
                      onClick={onOpenSignIn}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>Sign In &amp; Add Your Nationality</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Nationality Content (Full India Brief OR Embassy + Host Reception for any other country) */}
      {activeCountryName && (
        <>
          {bundle ? (
            <>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex items-start gap-3 text-xs text-amber-950">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Important Review Notice:</strong> {bundle.disclaimer}
                </p>
              </div>

              {bundle.currencySnapshot && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white rounded-2xl border border-teal-200 p-4 shadow-2xs">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-700">
                      <Coins className="w-3.5 h-3.5" />
                      Single Monthly Estimate
                    </span>
                    <p className="text-lg font-extrabold text-slate-900 mt-1 font-mono tabular-nums">
                      {bundle.currencySnapshot.singleMonthlyINR}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      ${bundle.currencySnapshot.singleMonthlyUSD.toLocaleString('en-US')} USD ·{' '}
                      {bundle.currencySnapshot.localMonthlySingle}
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl border border-indigo-200 p-4 shadow-2xs">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                      <Coins className="w-3.5 h-3.5" />
                      Couple Monthly Estimate
                    </span>
                    <p className="text-lg font-extrabold text-slate-900 mt-1 font-mono tabular-nums">
                      {bundle.currencySnapshot.coupleMonthlyINR}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      ${bundle.currencySnapshot.coupleMonthlyUSD.toLocaleString('en-US')} USD ·{' '}
                      {bundle.currencySnapshot.localMonthlyCouple}
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl border border-violet-200 p-4 shadow-2xs">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-700">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Core 25× Single Corpus
                    </span>
                    <p className="text-lg font-extrabold text-slate-900 mt-1 font-mono tabular-nums">
                      {bundle.currencySnapshot.singleFireCoreINR}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      ${bundle.currencySnapshot.singleFireCoreUSD.toLocaleString('en-US')} USD · 1 USD = ₹
                      {bundle.currencySnapshot.inrPerUsd} ({bundle.currencySnapshot.dateChecked})
                    </p>
                  </div>
                </div>
              )}

              {/* Profile Table matching PDF Ch. 18D */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-violet-50 to-indigo-50 border-b border-slate-200">
                  <h3 className="text-base font-extrabold text-slate-900">{bundle.headline}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {bundle.nationalityLabel} · Synchronized verbatim with PDF Chapter 18D
                  </p>
                </div>
                <div className="divide-y divide-slate-200">
                  {bundle.rows.map(row => (
                    <div
                      key={row.code}
                      className="p-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start"
                    >
                      <div className="md:col-span-3 space-y-1">
                        <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-violet-100 text-violet-800">
                          {row.code.toUpperCase()} · {row.category}
                        </span>
                        <div className="text-sm font-extrabold text-slate-900 leading-snug">
                          {row.title}
                        </div>
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            row.status === 'verified'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {row.status === 'verified' ? 'Verified' : 'Needs human review'}
                        </span>
                      </div>
                      <div className="md:col-span-9 space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        <p>{row.summary}</p>
                        {row.sourceUrl && (
                          <a
                            href={row.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
                          >
                            <span>{row.sourceLabel || row.sourceUrl}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 flex items-start gap-3 text-xs sm:text-sm text-indigo-950">
              <Info className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Customised for {activeCountryName}:</strong> Chapter 18D is enabled and
                includes your official <strong>{activeCountryName} Embassy / Consular Desk</strong>{' '}
                and <strong>{country.name} host-country reception notes</strong> below. Full
                home-country tax, remittance, and document-legalisation briefs for{' '}
                {activeCountryName} have not been added yet.
              </p>
            </div>
          )}

          {/* Embassy & Consular Desk */}
          {embassyContact && (
            <div className="bg-white rounded-3xl border border-teal-200 p-6 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-teal-800 font-extrabold text-sm">
                <Building2 className="w-4 h-4" />
                Official Consular Desk ({embassyContact.nationality} Citizens in {country.name})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
                <div>
                  <span className="font-bold text-slate-900 block">Diplomatic Mission</span>
                  {embassyContact.missionName}
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Location</span>
                  {embassyContact.cityAndDistrict}
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">24/7 Emergency Phone</span>
                  <span className="font-mono">{embassyContact.emergencyPhone}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Consular Email</span>
                  {embassyContact.consularEmail}
                </div>
                <div className="sm:col-span-2">
                  <span className="font-bold text-slate-900 block">Lost Passport Steps</span>
                  {embassyContact.lostPassportGuidance}
                </div>
              </div>
            </div>
          )}

          {/* Residence Corridor Context */}
          {corridorReception && (
            <div className="bg-indigo-50/50 rounded-3xl border border-indigo-200 p-6 space-y-2 text-xs sm:text-sm text-slate-700">
              <h4 className="font-extrabold text-indigo-950">
                Residence Corridor Context: {corridorReception.corridorLabel} (
                {corridorReception.affinityLevel})
              </h4>
              <p className="leading-relaxed">{corridorReception.overview}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};
