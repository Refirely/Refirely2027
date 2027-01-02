import {SwissEvidence} from './SwissEvidence'
import {AustriaEvidence} from './AustriaEvidence'
import {Evidence} from './MontenegroEvidence'
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Country } from '../types';
import {
  getCountryEmergencyHelpProfile,
  resolveEmbassyHelpForNationality,
  EnglishOperatorStatus,
} from '../data/countryEmergencyHelp';
import { getWorldCountryFlag } from '../data/userAccounts';
import {
  PhoneCall,
  ShieldAlert,
  Ambulance,
  Flame,
  Languages,
  Smartphone,
  Phone,
  Globe,
  AlertTriangle,
  Building2,
  Mail,
  MapPin,
  Lock,
  ExternalLink,
  Copy,
  Check,
  FileWarning,
  Info,
} from 'lucide-react';

interface CountryEmergencyHelpTabProps {
  country: Country;
  isAuthenticated: boolean;
  currentUserId: string;
  passportNationality?: string;
  originCountry?: string;
  residenceCountry?: string;
  onOpenLogin: () => void;
  onOpenProfile: () => void;
}

export const CountryEmergencyHelpTab: React.FC<CountryEmergencyHelpTabProps> = ({
  country,
  isAuthenticated,
  currentUserId,
  passportNationality,
  originCountry,
  residenceCountry,
  onOpenLogin,
  onOpenProfile,
}) => {
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const emergency = getCountryEmergencyHelpProfile(country);
  const isLoggedIn = isAuthenticated && currentUserId !== 'guest';
  const effectiveNationality = (
    passportNationality ||
    ''
  ).trim();
  const embassy =
    isLoggedIn && effectiveNationality
      ? resolveEmbassyHelpForNationality(country, effectiveNationality)
      : null;

  const handleCopy = (val: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(val);
      setCopiedValue(val);
      setTimeout(() => setCopiedValue(null), 2000);
    }
  };

  const getEnglishStatusBadge = (status: EnglishOperatorStatus) => {
    switch (status) {
      case '24/7 Direct English Operators':
        return 'bg-emerald-50 text-emerald-900 border-emerald-200';
      case 'English Transfer / Dedicated Tourist Line':
        return 'bg-indigo-50 text-indigo-900 border-indigo-200';
      case 'Local Language Primary — Use Tourist Line / Hotel':
        return 'bg-amber-50 text-amber-950 border-amber-300';
    }
  };

  const getServiceVisual = (service: string) => {
    if (service.includes('Police') && !service.includes('Tourist')) {
      return {
        icon: <ShieldAlert className="w-4 h-4 text-indigo-600" />,
        bg: 'from-indigo-50/90 to-white border-indigo-200',
        numColor: 'text-indigo-950',
      };
    }
    if (service.includes('Ambulance')) {
      return {
        icon: <Ambulance className="w-4 h-4 text-rose-600" />,
        bg: 'from-rose-50/90 to-white border-rose-200',
        numColor: 'text-rose-950',
      };
    }
    if (service.includes('Fire')) {
      return {
        icon: <Flame className="w-4 h-4 text-orange-600" />,
        bg: 'from-orange-50/90 to-white border-orange-200',
        numColor: 'text-orange-950',
      };
    }
    if (service.includes('Tourist')) {
      return {
        icon: <Languages className="w-4 h-4 text-teal-600" />,
        bg: 'from-teal-50/90 to-white border-teal-200',
        numColor: 'text-teal-950',
      };
    }
    return {
      icon: <PhoneCall className="w-4 h-4 text-violet-600" />,
      bg: 'from-violet-50/90 to-white border-violet-200',
      numColor: 'text-violet-950',
    };
  };

  return (
    <div className="space-y-8">
      {/* Top Emergency Header & English Operator Status */}
      <div className="relative overflow-hidden bg-white rounded-3xl border border-rose-200/80 p-6 sm:p-8 shadow-sm">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-600 via-amber-500 to-indigo-600" />

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-6">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-50 text-rose-900 border border-rose-200 mb-2">
              <PhoneCall className="w-3.5 h-3.5 text-rose-600" />
              24/7 Urgent Dispatch &amp; Helpline Directory · {country.name}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold bg-gradient-to-r from-slate-900 via-rose-950 to-indigo-950 bg-clip-text text-transparent">
              Emergency Help, Helplines &amp; Consular Desk in {country.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
              {emergency.englishOverview}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold ${getEnglishStatusBadge(
                emergency.englishStatus
              )}`}
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              <span>{emergency.englishStatus}</span>
            </span>
            <span className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs font-mono font-extrabold">
              IDD {emergency.dialing.internationalDialCode}
            </span>
          </div>
        </div>

        {/* All Helpline Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {emergency.helplines.map((line, idx) => {
            const style = getServiceVisual(line.service);
            const ptCig=country.id==='portugal'&&line.number.startsWith('800 202 148');
            const dial=ptCig?'800 202 148':line.number.split('/')[0].trim();
            const telHref = `tel:${dial.replace(/[^+\d]/g, '')}`;
            return (
              <motion.div
                key={idx}
                whileHover={{ y: -3 }}
                className={`p-5 rounded-2xl border bg-gradient-to-br ${style.bg} shadow-2xs flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-800">
                      {style.icon}
                      <span>{line.service}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-700">
                      {line.englishSupport}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 my-2">
                    <span className={`font-mono text-lg sm:text-xl font-extrabold ${style.numColor} break-all`}>
                      {line.number}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(ptCig?dial:line.number)}
                      title="Copy number"
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-indigo-700 cursor-pointer shrink-0"
                    >
                      {copiedValue === (ptCig?dial:line.number) ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{line.notes}</p>
                </div>

                {telHref.length > 4 && (
                  <a
                    href={telHref}
                    className="mt-4 pt-3 border-t border-slate-200/70 inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 hover:text-indigo-900"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Tap to Dial ({dial})</span>
                  </a>
                )}
                {ptCig && <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold text-indigo-800"><a href="sms:3060">Text 3060</a><a href="https://www.cig.gov.pt/area-portal-da-violencia/portal-violencia-domestica/servico-de-informacao-as-vitimas-de-violencia-domestica/">CIG · checked 2 Jan 2027</a></div>}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Section 2: How to Dial From Mobile, Landline & Roaming */}
      <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-teal-500 to-amber-500" />
        <div className="mb-5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 block mb-0.5">
            Technical Calling Protocol
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
            How to Dial Emergency Numbers in {country.name}
          </h3>
{country.id==='montenegro' && <Evidence ids={[19]}/> }
{country.id==='switzerland' && <SwissEvidence ids={["CH-10-02"]}/>}
{country.id==='austria' && <AustriaEvidence ids={[19]}/> }
          <p className="text-xs text-slate-500 mt-1">
            Emergency short codes behave differently on local SIMs, hotel landlines, international roaming, and internet calling apps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-teal-50/60 to-white border border-teal-200/80">
            <div className="flex items-center gap-2 font-extrabold text-teal-950 text-sm mb-2">
              <Smartphone className="w-4 h-4 text-teal-600" />
              <span>From a Local Mobile / eSIM</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {emergency.dialing.fromLocalMobile}
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-indigo-50/60 to-white border border-indigo-200/80">
            <div className="flex items-center gap-2 font-extrabold text-indigo-950 text-sm mb-2">
              <Phone className="w-4 h-4 text-indigo-600" />
              <span>From a Hotel or Home Landline</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {emergency.dialing.fromLocalLandline}
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-50/70 to-white border border-amber-200/90">
            <div className="flex items-center gap-2 font-extrabold text-amber-950 text-sm mb-2">
              <Globe className="w-4 h-4 text-amber-600" />
              <span>From International Roaming</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {emergency.dialing.fromInternationalRoaming}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-950">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed font-medium">{emergency.dialing.voipAndNoSimWarning}</p>
        </div>
      </div>

      {/* Section 3: Personalized Signed-In User's Embassy & Lost Passport Support */}
      <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-200/90 p-6 sm:p-8 shadow-sm">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-600 via-violet-500 to-teal-500" />

        {isLoggedIn && embassy ? (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="text-2xl leading-none mt-1" aria-hidden="true">
                  {getWorldCountryFlag(embassy.nationality)}
                </span>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700 block">
                    Your Nationality’s Diplomatic &amp; Lost Passport Help ({embassy.nationality})
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
                    {embassy.missionName}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenProfile}
                className="text-xs font-bold text-indigo-700 hover:text-indigo-900 hover:underline self-start cursor-pointer"
              >
                Update Nationality in Profile →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200/80 space-y-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-indigo-600" />
                    Emergency / After-Hours Consular Duty Phone
                  </span>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="font-mono text-sm font-extrabold text-slate-900">
                      {embassy.emergencyPhone}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(embassy.emergencyPhone)}
                      className="p-1.5 rounded-lg bg-white border border-indigo-200 text-slate-500 hover:text-indigo-700 cursor-pointer shrink-0"
                      title="Copy duty phone"
                    >
                      {copiedValue === embassy.emergencyPhone ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                  {embassy.regularPhone && (
                    <span className="text-[11px] text-slate-600 block mt-1">
                      Regular Chancery: <strong className="font-mono">{embassy.regularPhone}</strong>
                    </span>
                  )}
                </div>

                <div className="pt-2.5 border-t border-indigo-200/70">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-indigo-600" />
                    {embassy.consularEmail.startsWith('https://')
                      ? 'Official Consular & Lost Passport Enquiry Form'
                      : 'Consular & Lost Passport Email'}
                  </span>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    {embassy.consularEmail.startsWith('https://') ? (
                      <a
                        href={embassy.consularEmail}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-sans text-xs sm:text-sm font-bold text-indigo-700 hover:text-indigo-900 hover:underline break-all"
                      >
                        <span>Open Official Mission Consular Contact Desk</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : embassy.consularEmail.includes('@') ? (
                      <a
                        href={`mailto:${embassy.consularEmail.split('/')[0].trim()}`}
                        className="font-mono text-xs sm:text-sm font-bold text-indigo-950 hover:text-indigo-700 hover:underline break-all"
                      >
                        {embassy.consularEmail}
                      </a>
                    ) : (
                      <span className="font-mono text-xs sm:text-sm font-bold text-indigo-950 break-all">
                        {embassy.consularEmail}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy(embassy.consularEmail)}
                      className="p-1.5 rounded-lg bg-white border border-indigo-200 text-slate-500 hover:text-indigo-700 cursor-pointer shrink-0"
                      title="Copy consular contact"
                    >
                      {copiedValue === embassy.consularEmail ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    Location &amp; Jurisdiction
                  </span>
                  <p className="text-xs font-semibold text-slate-900 mt-1 leading-relaxed">
                    {embassy.cityAndDistrict}
                  </p>
                  {embassy.additionalConsulates && (
                    <p className="text-[11px] text-slate-600 mt-1.5">
                      <strong>Regional Consulates:</strong> {embassy.additionalConsulates}
                    </p>
                  )}
                </div>

                <div className="pt-2.5 border-t border-slate-200">
                  <a
                    href={embassy.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 hover:text-indigo-900 hover:underline"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Open Official Embassy / Consular Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Lost Passport Action Protocol */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50/80 via-white to-teal-50/60 border border-amber-200/90 space-y-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-amber-950">
                <FileWarning className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Lost or Stolen Passport Emergency Protocol</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {embassy.lostPassportGuidance}
              </p>
            </div>

            <p className="flex items-start gap-1.5 text-[11px] text-slate-500 leading-relaxed">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>{embassy.verificationNote}</span>
            </p>
          </div>
        ) : isLoggedIn ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Set Your Nationality / Passport Country for Embassy Emergency Contacts
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Add your nationality or origin country in your Profile to automatically load your Embassy’s 24/7 duty phone, consular email ID, and lost-passport steps in {country.name}.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenProfile}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Set Nationality in Profile
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Unlock Your Home Embassy &amp; Consular Lost-Passport Contacts
                </h3>
                <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                  Sign in so we can automatically display your nationality’s Embassy address in {country.name}, 24/7 emergency duty phone number, consular email ID, and emergency travel document instructions.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white text-xs font-bold shrink-0 cursor-pointer shadow-xs"
            >
              Sign In for Embassy Desk
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
