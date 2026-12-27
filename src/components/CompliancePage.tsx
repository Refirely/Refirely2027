import {FitMethod} from './DestinationFit'
import React from 'react';
import {
  COMPLIANCE_BUSINESS_INFO,
  COMPLIANCE_PAGES,
  COMPLIANCE_PAGE_BY_ID,
  CompliancePageId,
} from '../data/complianceContent';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  MessageCircle,
  FileText,
  Scale,
  Info,
} from 'lucide-react';

interface CompliancePageProps {
  pageId: CompliancePageId;
  onNavigate?: (pageId: CompliancePageId) => void;
  onBackHome?: () => void;
}

export const CompliancePage: React.FC<CompliancePageProps> = ({
  pageId,
  onNavigate,
  onBackHome,
}) => {
  const page = COMPLIANCE_PAGE_BY_ID[pageId];
  const companyPages = COMPLIANCE_PAGES.filter(p => p.category === 'company');
  const legalPages = COMPLIANCE_PAGES.filter(p => p.category === 'legal');

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: CompliancePageId) => {
    if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      onNavigate(targetId);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onBackHome && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      onBackHome();
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 min-h-14 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <a
            href="/"
            onClick={handleHomeClick}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-indigo-700 transition-colors whitespace-nowrap min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back to ReFIREly Home</span>
          </a>

          <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
            Last Updated: {page.lastUpdated}
          </span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Navigation (Desktop Sticky, Mobile Compact Grid) */}
          <aside className="lg:col-span-3 lg:sticky lg:top-20 space-y-5 order-2 lg:order-1">
            <nav
              aria-label="Company and Legal Policies"
              className="rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 space-y-5 shadow-2xs"
            >
              <div>
                <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 mb-2.5 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>Company</span>
                </h2>
                <ul className="space-y-1">
                  {companyPages.map(item => {
                    const active = item.id === page.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={item.path}
                          onClick={e => handleLinkClick(e, item.id)}
                          aria-current={active ? 'page' : undefined}
                          className={`block px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-indigo-50 text-indigo-800 border border-indigo-200/80'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                          }`}
                        >
                          {item.navLabel}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 mb-2.5 flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>Legal &amp; Policies</span>
                </h2>
                <ul className="space-y-1">
                  {legalPages.map(item => {
                    const active = item.id === page.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={item.path}
                          onClick={e => handleLinkClick(e, item.id)}
                          aria-current={active ? 'page' : undefined}
                          className={`block px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-indigo-50 text-indigo-800 border border-indigo-200/80'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                          }`}
                        >
                          {item.navLabel}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Compact Operator Block */}
              <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
                <p className="font-bold text-slate-800">{COMPLIANCE_BUSINESS_INFO.brandName}</p>
                <p>Proprietor: {COMPLIANCE_BUSINESS_INFO.legalProprietor}</p>
                <p>
                  <a
                    href={`mailto:${COMPLIANCE_BUSINESS_INFO.supportEmail}`}
                    className="text-indigo-700 hover:underline font-medium"
                  >
                    {COMPLIANCE_BUSINESS_INFO.supportEmail}
                  </a>
                </p>
              </div>
            </nav>
          </aside>

          {/* Policy Document Body */}
          <article className="lg:col-span-9 order-1 lg:order-2 relative overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-sm">
            {/* Brand Top Ribbon */}
            <div className="h-1.5 w-full bg-gradient-to-r from-teal-500 via-indigo-500 to-amber-500" />

            <div className="p-6 sm:p-10 space-y-8">
              {/* Header */}
              <header className="space-y-3 border-b border-slate-100 pb-6">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-indigo-700">
                  <span className="uppercase tracking-[0.14em]">
                    {page.category === 'company' ? 'Company Information' : 'Legal & Compliance'}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-slate-500 font-medium">
                    Effective / Last Updated: {page.lastUpdated}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 leading-tight">
                  {page.title}
                </h1>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
                  {page.subtitle}
                </p>
              </header>

              {/* Highlighted Status / Summary Callout */}
              {page.summaryHighlight && (
                <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-indigo-950 leading-relaxed">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <p>{page.summaryHighlight}</p>
                </div>
              )}

              {page.id !== 'cookie-policy' && page.id !== 'methodology' && (
                <nav aria-label="Dossier and membership information" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-indigo-700">
                  <a href="/pricing" className="hover:underline">Pricing &amp; membership</a>
                  <a href="/dossiers" className="hover:underline">Browse dossiers</a>
                  {page.id !== 'delivery-policy' && <a href="/delivery-policy" className="hover:underline">Digital delivery</a>}
                  {page.id !== 'refund-policy' && <a href="/refund-policy" className="hover:underline">Refunds &amp; cancellations</a>}
                  {page.id !== 'contact' && <a href="/contact" className="hover:underline">Contact support</a>}
                </nav>
              )}

              {/* Direct Interactive Contact Cards for /contact */}
              {page.id === 'contact' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <a
                    href={`mailto:${COMPLIANCE_BUSINESS_INFO.supportEmail}`}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-indigo-50/50 hover:border-indigo-200 p-4 transition-colors space-y-1"
                  >
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                      <Mail className="w-4 h-4 shrink-0" />
                      <span>Email Support &amp; Grievance</span>
                    </div>
                    <p className="text-sm font-extrabold text-slate-900">
                      {COMPLIANCE_BUSINESS_INFO.supportEmail}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Reply {COMPLIANCE_BUSINESS_INFO.responseSla.toLowerCase()}
                    </p>
                  </a>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700">
                      <Phone className="w-4 h-4 shrink-0" />
                      <span>Phone &amp; WhatsApp</span>
                    </div>
                    <p className="text-sm font-extrabold text-slate-900">
                      <a href={COMPLIANCE_BUSINESS_INFO.supportPhoneHref} className="hover:underline">
                        {COMPLIANCE_BUSINESS_INFO.supportPhoneDisplay}
                      </a>
                    </p>
                    <a
                      href={COMPLIANCE_BUSINESS_INFO.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Support Hours</span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900">
                      {COMPLIANCE_BUSINESS_INFO.supportHours}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Target reply: {COMPLIANCE_BUSINESS_INFO.responseSla}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>Business Address</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {COMPLIANCE_BUSINESS_INFO.registeredAddressLines.join(', ')}
                    </p>
                  </div>
                </div>
              )}

              {/* Quick Section Jump Links */}
              {page.sections.length > 3 && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 sm:p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 mb-2">
                    On This Page
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                    {page.sections.map(sec => (
                      <li key={sec.id}>
                        <a
                          href={`#${sec.id}`}
                          className="text-indigo-700 hover:text-indigo-900 hover:underline font-medium"
                        >
                          {sec.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {page.id==='methodology' && <FitMethod/>}
              {/* Policy Sections */}
              <div className="space-y-8">
                {page.sections.map(section => (
                  <section key={section.id} id={section.id} className="space-y-3 scroll-mt-24">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="text-sm text-slate-700 leading-relaxed"
                      >
                        {p}
                      </p>
                    ))}
                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
                        {section.bullets.map((b, idx) => (
                          <li key={idx}>{b}</li>
                        ))}
                      </ul>
                    )}
                    {section.note && (
                      <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3.5 flex items-start gap-2.5 text-xs text-amber-950 leading-relaxed">
                        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <p>{section.note}</p>
                      </div>
                    )}
                  </section>
                ))}
              </div>

              {/* Operator Footer Notice Inside Page */}
              <footer className="pt-6 border-t border-slate-200/80 text-xs text-slate-500 space-y-1">
                <p className="font-semibold text-slate-700">
                  {COMPLIANCE_BUSINESS_INFO.businessStructure}
                </p>
                <p>
                  {COMPLIANCE_BUSINESS_INFO.registeredAddressSingleLine} ·{' '}
                  {COMPLIANCE_BUSINESS_INFO.gstStatus}
                </p>
              </footer>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
