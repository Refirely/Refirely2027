import {SwissEvidence} from './SwissEvidence'
import {AustriaEvidence} from './AustriaEvidence'
import {Evidence} from './MontenegroEvidence'
import fiveEditions from '../data/fiveEditions.json'
import {reviewPlans} from '../data/reviewBudgets';
import React from 'react';
import { motion } from 'motion/react';
import { Country } from '../types';
import { getSoloFemaleCountryProfile } from '../data/countrySoloFemaleTravel';
import {
  ShieldCheck,
  Moon,
  Car,
  MapPin,
  CheckCircle2,
  XCircle,
  Sparkles,
  Users,
  AlertTriangle,
  PhoneCall,
} from 'lucide-react';

interface CountrySoloFemaleTabProps {
  country: Country;
  onNavigateTab?: (tab: 'emergency' | 'housing' | 'travel') => void;
}

export const CountrySoloFemaleTab: React.FC<CountrySoloFemaleTabProps> = ({
  country,
  onNavigateTab,
}) => {
  const profile=getSoloFemaleCountryProfile(country)
 const sf=country.id==='switzerland'?{...profile,realityHeadline:'Compare the route home after dark',nightWalkabilityVerdict:'Check lighting and last connections',rideshareReliabilityVerdict:'Check service locally',streetHarassmentVerdict:'Varies by setting'}:country.id==='austria'?{...profile,realityHeadline:'Vienna after dark · assess the street, arrival time and last connection',nightWalkabilityVerdict:'Check the route after dark',rideshareReliabilityVerdict:'Check pickup coverage',streetHarassmentLevel:'No verified local rate',nightWalkabilityDetail:'Walk the final stretch from the transport stop in daylight first. Check lighting at crossings, open shops, accessible exits and whether an alternative stop has better visibility. Allow for changes to the last service on weekends and public holidays.'}:country.id!=='montenegro'?profile:{...profile,nightWalkabilityVerdict:'Assess each route after dark',rideshareReliabilityVerdict:'Confirm pickup before leaving',rideshareDetail:'Check dispatch locally. A global ride app installed on your phone does not guarantee a car in your municipality.',rideshareApps:profile.rideshareApps.map((a,i)=>({...a,appName:i?'Accommodation pickup':'Licensed taxi dispatch',reliability:'Official Dispatch Only' as const,guidance:i?'Ask the host to confirm the plate and pickup location.':'Agree on a fare or meter and confirm the destination before boarding.'})),rideshareSafetyHabits:profile.rideshareSafetyHabits.map(h=>/Bolt|Uber/.test(h)?'Share the plate, route and estimated arrival with a trusted person. Wait inside until the driver arrives.':h),vettedNeighborhoods:profile.vettedNeighborhoods.map((n,i)=>({...n,transitAndLighting:i===0?'Walk the route before dark. Check lighting, pavement and a staffed pickup point along the last stretch.':i===1?'Check the final return service and identify a well-lit place to wait if it is cancelled.':'Test phone coverage on the last stretch and agree on an identifiable pickup landmark.'}))}


  const getReliabilityBadge = (
    reliability: 'Primary Recommended' | 'Solid Backup' | 'Official Dispatch Only'
  ) => {
    switch (reliability) {
      case 'Primary Recommended':
        return 'bg-emerald-50 text-emerald-900 border-emerald-200';
      case 'Solid Backup':
        return 'bg-indigo-50 text-indigo-900 border-indigo-200';
      case 'Official Dispatch Only':
        return 'bg-amber-50 text-amber-900 border-amber-300';
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner: Why Generic Country Safety Scores Are Not Enough */}
      <div className="relative overflow-hidden bg-white rounded-3xl border border-violet-200/80 p-6 sm:p-8 shadow-sm">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-500 via-rose-500 to-amber-500" />
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-violet-50 text-violet-900 border border-violet-200 mb-2.5">
              <ShieldCheck className="w-3.5 h-3.5 text-violet-600" />
              Solo Female Ground Reality · {country.name}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold bg-gradient-to-r from-slate-900 via-violet-950 to-rose-900 bg-clip-text text-transparent">
              Solo Female Travelers Guide: Beyond Generic Safety Scores
            </h2>
            <p className="text-sm font-bold text-slate-800 mt-2">{sf.realityHeadline}</p>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              {country.id==='austria'?'A citywide score cannot tell you whether the way from a U-Bahn station to your building feels safe after a late shift. Review lighting, staffed stops and backup transport in the neighbourhood you are considering.':reviewPlans[country.id]?.healthShare?'Check the exact route, arrival time and recent local advice. National figures cannot establish safety for women travelling alone.':sf.whyGenericScoresMissTheMark}
            </p>
          </div>

          {/* 4 Female-Specific Calibration Tiles */}
{!reviewPlans[country.id]?.healthShare && (          <div className="grid grid-cols-2 gap-3 shrink-0 lg:w-96">
            <div className="relative overflow-hidden p-3.5 rounded-2xl bg-gradient-to-br from-violet-50/90 to-white border border-violet-200/90">
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-800 block">
                Solo Female Score
              </span>
              <span className="font-mono text-2xl font-extrabold text-violet-950 mt-0.5 block">
                {country.id==='austria'?'Editorial 95/100':['switzerland','montenegro'].includes(country.id)?'Unrated':sf.soloFemaleSafetyScore+'/100'}
              </span>
              <span className="text-[11px] text-violet-700 font-semibold block">
                {country.id==='switzerland'?'Check locally':country.id==='austria'?'Legacy estimate':'Female-Calibrated'}
              </span>
            </div>

            <div className="relative overflow-hidden p-3.5 rounded-2xl bg-gradient-to-br from-indigo-50/90 to-white border border-indigo-200/90">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-800 block">
                Night Walkability
              </span>
              <span className="font-mono text-2xl font-extrabold text-indigo-950 mt-0.5 block">
                {country.id==='austria'?'Editorial 96/100':['switzerland','montenegro'].includes(country.id)?'Route specific':sf.nightWalkabilityScore+'/100'}
              </span>
              <span className="text-[11px] text-indigo-800 font-semibold block leading-tight">
                {sf.nightWalkabilityVerdict}
              </span>
            </div>

            <div className="relative overflow-hidden p-3.5 rounded-2xl bg-gradient-to-br from-teal-50/90 to-white border border-teal-200/90">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 block">
                Rideshare Reliability
              </span>
              <span className="text-xs font-extrabold text-teal-950 mt-1 block leading-snug">
                {sf.rideshareReliabilityVerdict}
              </span>
            </div>

            <div className="relative overflow-hidden p-3.5 rounded-2xl bg-gradient-to-br from-rose-50/90 to-white border border-rose-200/90">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 block">
                Street Attention
              </span>
              <span className="text-xs font-extrabold text-rose-950 mt-1 block leading-snug">
                {sf.streetHarassmentLevel}
              </span>
            </div>
          </div>)}
        </div>
      </div>

      {/* Section 1: Night Walkability & Rideshare Reliability */}
      <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-teal-500 to-violet-500" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 block mb-0.5">
              Evening Mobility &amp; App Transport
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Night Walkability &amp; Rideshare Reliability in {country.name}
            </h3>
{country.id==='montenegro' && <Evidence ids={[18]}/> }
{country.id==='switzerland' && <SwissEvidence ids={["CH-09-01", "CH-09-02"]}/>}
{country.id==='austria' && <AustriaEvidence ids={[18]}/> }
          </div>
          <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200 text-xs font-extrabold self-start sm:self-auto">
            {sf.nightWalkabilityVerdict}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Night Walkability Detail */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 border border-indigo-100">
            <div className="flex items-center gap-2 mb-2.5">
              <Moon className="w-4 h-4 text-indigo-600" />
              <h4 className="text-sm font-extrabold text-slate-900">
                Walking After Dark &amp; Street Lighting Reality
              </h4>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-4">
              {sf.nightWalkabilityDetail}
            </p>
            <div className="pt-3 border-t border-slate-200/80">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 block mb-2">
                Smart Nighttime Transit Habits
              </span>
              <ul className="space-y-2">
                {sf.rideshareSafetyHabits.map((habit, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                    <span>{habit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Rideshare Apps & Verification */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-teal-50/40 via-white to-emerald-50/30 border border-teal-200/80">
            <div className="flex items-center gap-2 mb-2.5">
              <Car className="w-4 h-4 text-teal-600" />
              <h4 className="text-sm font-extrabold text-slate-900">
                Vetted Ride Apps &amp; Safe Transport Ranking
              </h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-3.5">{sf.rideshareDetail}</p>
            <div className="space-y-2.5">
              {sf.rideshareApps.map((app, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-extrabold text-slate-900">{app.appName}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${getReliabilityBadge(
                        app.reliability
                      )}`}
                    >
                      {app.reliability}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{app.guidance}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Vetted Safe Neighborhoods for Solo Women */}
      <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block mb-0.5">
              Street-Level Micro-Locations
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {['colombia','malaysia','greece','mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(country.id) ? 'Before you book a stay in' : 'Vetted Safe Neighborhoods for Solo Women in'} {country.name}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {['colombia','malaysia','greece','mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(country.id) ? 'Check the exact address, evening transport and building access before committing.' : 'Specific residential pockets chosen for street lighting, elevator/concierge housing, transit ease, and calm late-night ambiance.'}
            </p>
          </div>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('housing')}
              className="text-xs font-bold text-indigo-700 hover:text-indigo-900 hover:underline self-start sm:self-auto cursor-pointer"
            >
              View Rent Ranges in Housing Tab →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sf.vettedNeighborhoods.map((hood, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -3 }}
              className="relative overflow-hidden p-5 rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/40 via-white to-teal-50/30 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2 mb-2.5">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-800 block">
                    {hood.city}
                  </span>
                  <h4 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{hood.neighborhood}</span>
                  </h4>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-200 text-[10px] font-extrabold shrink-0">
                  {country.id==='austria'?'Assess your route at night':hood.safetyTier}
                </span>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed mb-3">{hood.whyVetted}</p>

              <div className="space-y-1.5 pt-3 border-t border-slate-200/80 text-[11px] text-slate-600">
                <div>
                  <strong className="text-slate-800">Transit &amp; Lighting:</strong>{' '}
                  {country.id==='switzerland'?['Test the station route and any hillside section before dark.','Check the walk between Vevey station and the waterfront with shopping.','Compare the final departures from Lucerne and your particular Lake Zug stop.'][idx]||hood.transitAndLighting:hood.transitAndLighting}
                </div>
                <div className="text-amber-900">
                  <strong>Evening Nuance:</strong> {country.id==='switzerland'?['Check the return bus to your exact address and the lighting at the entrance.','Save an uphill bus alternative from the promenade in Montreux.','Check a road alternative if a boat or train stops running.'][idx]||hood.eveningCaution:hood.eveningCaution}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Section 3: What To Do / Be Conscious Of vs. What To Avoid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative overflow-hidden bg-white rounded-3xl border border-emerald-200/90 p-6 shadow-sm">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
          <h3 className="text-base sm:text-lg font-extrabold text-emerald-950 flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>What To Do &amp; Stay Conscious Of</span>
          </h3>
          <ul className="space-y-3">
            {sf.whatToDoAndConscious.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-mono text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative overflow-hidden bg-white rounded-3xl border border-rose-200/90 p-6 shadow-sm">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 to-amber-500" />
          <h3 className="text-base sm:text-lg font-extrabold text-rose-950 flex items-center gap-2 mb-4">
            <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>What To Avoid as a Solo Woman</span>
          </h3>
          <ul className="space-y-3">
            {sf.whatToAvoid.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-1" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Section 4: Dress Norms, Women's Circles & Quick Link to Emergency Help */}
      <div className="relative overflow-hidden bg-white rounded-3xl border border-violet-200/80 p-6 sm:p-8 shadow-sm">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-500 via-indigo-500 to-teal-500" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <div className="p-4 rounded-2xl bg-violet-50/50 border border-violet-200/80">
            <span className="text-xs font-extrabold text-violet-950 flex items-center gap-1.5 mb-1.5">
              <Sparkles className="w-4 h-4 text-violet-600" />
              Cultural Dress &amp; Public Etiquette
            </span>
            <p className="text-xs text-slate-700 leading-relaxed">
              {sf.culturalDressAndEtiquette}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200/80">
            <span className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5 mb-1.5">
              <Users className="w-4 h-4 text-indigo-600" />
              Trusted Expat Women’s Communities
            </span>
            <p className="text-xs text-slate-700 leading-relaxed">
              {sf.femaleExpatCommunities}
            </p>
          </div>
        </div>

        {onNavigateTab && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50/80 via-amber-50/60 to-indigo-50/70 border border-rose-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <PhoneCall className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                  Save Emergency Helplines &amp; Embassy Duty Contacts Before Going Out
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  View Police, Tourist Police, Ambulance, Women’s Helpline numbers, dialing rules, and your nationality’s Embassy contacts.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('emergency')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-700 hover:to-indigo-700 text-white text-xs font-bold shrink-0 cursor-pointer shadow-2xs transition-all"
            >
              Open Emergency Help Tab →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
