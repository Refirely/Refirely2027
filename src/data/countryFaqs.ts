import ch from '../data/switzerland.json'
import ie from '../data/irelandPlan.json';
import fiveEditions from './fiveEditions.json'
import {six,scenario} from './sixReviews'
import { Country, PreRetirementFaqItem } from '../types';

/**
 * Country-specific pre-retirement hurdles and FAQ answers.
 * Provides concrete guidance on banking, tax residency, language barriers, healthcare, and rental logistics.
 */
export const COUNTRY_SPECIFIC_FAQS: Record<string, PreRetirementFaqItem[]> = {
  portugal: [
    {
      id: 'pt-banking-account',
      question: 'How do I open a Portuguese bank account before or during my D7 visa application?',
      category: 'banking',
      categoryLabel: 'Banking & Money',
      hurdleSeverity: 'Moderate',
      shortSummary: "Check the bank and your consulate separately. A Portuguese NIF, foreign tax identifier and fiscal representative serve different purposes.",
      detailedAnswer: "Banco de Portugal lists a Portuguese tax number or an equivalent issued by a foreign authority among identification details. Individual banks may ask for additional documents. Ask the consulate handling your residence application whether it needs a Portuguese account, recurring income evidence or a minimum balance. Obtain the checklist before arranging a transfer.",
      actionableChecklist: [
        "Check whether you need a Portuguese NIF and what representation or electronic notification rules apply to your address.",
        'Gather certified proof of income/pension (translated or apostilled if required by the bank)',
        "Confirm which proof of address the bank accepts and how recent it must be.",
        'US citizens: expect FATCA compliance forms (W-9) and proof of taxpayer identification',
        "Compare the net euros credited after exchange margins and fees. Retain statements showing the source of funds.",
      ],
      keyAgenciesOrForms: ['Autoridade Tributária (Finanças)', 'IRS Form W-9 (FATCA)', 'Millennium BCP / Novo Banco / ActivoBank'],
      estimatedResolutionTime: "Depends on the institution and document checks",
    },
    {
      id: 'pt-tax-residency',
      question: 'How does tax residency work in Portugal, and what happened after the NHR tax regime changed?',
      category: 'taxes',
      categoryLabel: 'Taxes & Residency',
      hurdleSeverity: 'High',
      shortSummary: 'Portuguese tax residence can arise after more than 183 days in a relevant 12-month period or sooner if you have a home that indicates habitual residence. Check pension and treaty treatment individually.',
      detailedAnswer: 'Under Article 16 of the Portuguese IRS Code, count days in any 12-month period starting or ending in the tax year. A home held in circumstances indicating an intention to keep and occupy it as a habitual residence can qualify even with fewer days. Separate rules and exceptions apply. Ask a qualified adviser to check the effective date, competing residence claims, pension type and applicable treaty before estimating tax.',
      actionableChecklist: [
        'Track physical days in Portugal rigorously using an entry log or passport stamps',
        'Consult an adviser familiar with your residence jurisdictions, pension sources and applicable treaties',
        'Check home-country filing and foreign account reporting obligations separately',
        'Register with the Portal das Finanças to monitor your Portuguese tax status once residency is granted'
      ],
      keyAgenciesOrForms: ['Portal das Finanças', 'FinCEN Form 114 (FBAR)', 'IRS Form 8938', 'Model 3 (Portuguese IRS)'],
      estimatedResolutionTime: 'Consultation prior to moving; annual filing in April–June'
    },
    {
      id: 'pt-language-barrier',
      question: 'How significant is the language barrier for healthcare, daily life, and government paperwork in Portugal?',
      category: 'language',
      categoryLabel: 'Language & Bureaucracy',
      hurdleSeverity: 'Moderate',
      shortSummary: 'English is widely spoken in the Algarve, Lisbon, and private hospitals, but civil registry offices, AIMA (immigration), and tax offices strictly operate in European Portuguese.',
      detailedAnswer: 'English availability varies by area and service. Ask a clinic in advance whether the consultation and discharge instructions are available in your preferred language. Arrange interpretation for legal documents and public appointments.',
      actionableChecklist: [
        'Hire an accredited English-speaking immigration attorney or solicitor for AIMA appointments',
        'Learn European Portuguese pronunciation rather than Brazilian Portuguese, as vowels are swallowed differently in Continental speech',
        'Request bilingual medical summaries or utilize private clinics with international patient desks',
        'Join municipal Portuguese as a Foreign Language (PLA) subsidized classes once your residency card arrives'
      ],
      keyAgenciesOrForms: ['AIMA', 'Junta de Freguesia (Atestado de Residência)', 'Instituto Camões (PLA Courses)'],
      estimatedResolutionTime: 'Immediate reliance on translators; 6–12 months for conversational baseline'
    },
    {
      id: 'pt-healthcare-medicare',
      question: 'Can I use US Medicare in Portugal, and how do I access the public SNS vs private insurance?',
      category: 'healthcare',
      categoryLabel: 'Healthcare & Prescriptions',
      hurdleSeverity: 'Moderate',
      shortSummary: "Original Medicare generally has very limited foreign coverage. Check your plan before relying on it in Portugal.",
      detailedAnswer: "Ask the insurer about exclusions, pre-existing conditions and repatriation. Once legally resident, contact your local health centre about SNS registration, an assigned patient number and proof of entitlement. A number alone does not guarantee coverage or a family doctor. Budget separately for prescriptions and private care.",
      actionableChecklist: [
        "Discuss return plans and possible late-enrolment penalties with Medicare before changing coverage.",
        "Check legal import limits for each medicine. Bring prescriptions and medicines in original packaging.",
        "Ask the visa office which insurance evidence it accepts.",
        'Register for your Número de Utente at your local Centro de Saúde as soon as your residence card is in hand'
      ],
      keyAgenciesOrForms: ['Serviço Nacional de Saúde (SNS)', 'Centro de Saúde', 'Número de Utente', 'Private networks (CUF, Luz)'],
      estimatedResolutionTime: 'Private coverage instant; SNS registration within 30 days of receiving Título'
    },
    {
      id: 'pt-housing-rental',
      question: 'Why do Portuguese landlords ask for a fiador (guarantor), and how can expat retirees bypass this?',
      category: 'housing',
      categoryLabel: 'Housing & Settling In',
      hurdleSeverity: 'Moderate',
      shortSummary: "A landlord may ask for a guarantor. Consider documented pension income or a bank guarantee. Ask for a written breakdown before sending any funds.",
      detailedAnswer: 'Civil Code Article 1076 permits up to two months of advance rent by written agreement and separately caps security at two rents. At EUR 1,000 per month these limits are EUR 2,000 each. They are not mandatory charges. Identify the covered months to avoid double payment.',
      actionableChecklist: [
        'Never sign a lease without confirming Finanças registration (Portal das Finanças) and obtaining monthly rent receipts (recibos de renda) required by AIMA',
        "Have a Portuguese adviser check the deposit and advance rent against Article 1076.",
        'If a landlord asks for more upfront in lieu of a fiador, consult a Portuguese lawyer or explore a bank guarantee instead of exceeding statutory caps',
        'Inspect heating and insulation: older Portuguese apartments frequently lack central heating and can develop winter dampness'
      ],
      keyAgenciesOrForms: ['Portal das Finanças (Registo de Contratos de Arrendamento)', 'Caderneta Predial (Property Tax Sheet)'],
      estimatedResolutionTime: '3 to 6 weeks for property search and contract registration'
    },
    {
      id: 'pt-citizenship-2026-law',
      question: "How should I plan for permanent residence and Portuguese citizenship?",
      category: 'taxes',
      categoryLabel: "Residency and citizenship",
      hurdleSeverity: 'High',
      shortSummary: "Plan two separate timelines. A residence permit does not by itself establish eligibility for a Portuguese passport.",
      detailedAnswer: 'The Portuguese government guide updated 19 October 2026 lists 7 years of legal residence for EU or Portuguese-speaking-country nationals and 10 years for other nationals under the general residence route. Brazil falls in the first group and India in the second. Other routes and transitional rules may apply. Ask IRN to confirm how your time counts. Permanent residence is separate.',
      actionableChecklist: [
        "Record the dates you applied for, received and renewed each permit.",
        'Have a licensed Portuguese immigration lawyer verify how your exact residency clock and transitional status are counted before applying',
        'Archive every AIMA residence card, renewal receipt, and visa stamp to document continuous accumulated legal residence',
        "Ask which language certificates are accepted for the specific application.",
      ],
      keyAgenciesOrForms: ['AIMA', 'IRN', 'Diário da República – consolidated nationality law'],
      estimatedResolutionTime: "Eligibility and processing times vary by route and filing date",
    }
  ],

  spain: [
    {
      id: 'es-banking-nie',
      question: 'How do I open a Spanish bank account, and what is the difference between a resident and non-resident account?',
      category: 'banking',
      categoryLabel: 'Banking & Money',
      hurdleSeverity: 'Moderate',
      shortSummary: 'Banks decide which documents they accept. An NIE identifies a foreign national. It does not grant residence.',
      detailedAnswer: 'Ask two banks for a written checklist for your status. Confirm whether a non-resident account can be converted, which documents need translation and the total cost of card and transfer services.',
      actionableChecklist: ['Confirm identity and address requirements.', 'Bring proof of pension or savings and tax residence.', 'Update your status with the bank when it changes.'],
      keyAgenciesOrForms: ['Comisaría General de Extranjería (NIE/TIE)', 'Banco Sabadell / CaixaBank / BBVA', 'Modelo 790 Codigo 012'],
      estimatedResolutionTime: 'Confirm timing with the responsible office',
    },
    {
      id: 'es-tax-residency',
      question: 'Will Spain tax my worldwide retirement pensions, and what about the Spanish Wealth Tax (Patrimonio)?',
      category: 'taxes',
      categoryLabel: 'Taxes & Residency',
      hurdleSeverity: 'High',
      shortSummary: 'Spain generally taxes residents on worldwide income. A pension can fall under a specific treaty article.',
      detailedAnswer: 'Count days by calendar year. Spanish economic interests, family circumstances and treaty tie-breakers can matter even below 184 days. Separate government service, social security and private pensions. Wealth, solidarity and reporting obligations are separate tests.',
      actionableChecklist: ['Map assets, acquisition costs and pension payers before moving.', 'Check both countries and the applicable treaty with an adviser.', 'Check regional rules and foreign asset declarations each year.'],
      keyAgenciesOrForms: ['Agencia Tributaria (Hacienda)', 'Modelo 720 (Overseas Assets)', 'Modelo 100 (IRPF Annual Return)'],
      estimatedResolutionTime: 'Confirm timing with the responsible office',
    },
    {
      id: 'es-language-gestor',
      question: 'Do I need a gestor (administrative agent) to navigate Spanish paperwork if I do not speak fluent Spanish?',
      category: 'language',
      categoryLabel: 'Language & Bureaucracy',
      hurdleSeverity: 'High',
      shortSummary: 'A gestor can help with forms and appointments. Many steps can also be handled directly.',
      detailedAnswer: 'Ask for a written scope and an itemised fee including translations. Use the municipal office for registration instructions. Seek a qualified professional for disputed tax or immigration matters.',
      actionableChecklist: ['Identify the agency and obtain its checklist.', 'Confirm representation requirements.', 'Keep submission receipts and control of digital credentials.'],
      keyAgenciesOrForms: ['Colegio de Gestores Administrativos', 'Extranjería (Cita Previa)', 'Ayuntamiento (Certificado de Empadronamiento)'],
      estimatedResolutionTime: 'Confirm timing with the responsible office',
    },
    {
      id: 'es-healthcare-convenio',
      question: 'How do I bridge the gap between private visa insurance and Spain’s public healthcare (Convenio Especial)?',
      category: 'healthcare',
      categoryLabel: 'Healthcare & Prescriptions',
      hurdleSeverity: 'Moderate',
      shortSummary: 'Check public entitlement before purchasing cover. Keep valid insurance until replacement coverage is confirmed.',
      detailedAnswer: 'For the special agreement, verify one continuous year of effective residence immediately before application, municipal registration and no other public entitlement. Basic monthly fees are EUR 60 below age 65 and EUR 157 from 65. Regional additions and prescription costs may apply.',
      actionableChecklist: ['Check your consulate’s insurance rules, including acceptable public cover.', 'Ask the regional service which documents establish residence.', 'Confirm exclusions and the effective date in writing.'],
      keyAgenciesOrForms: ['Sistema Nacional de Salud (SNS)', 'Convenio Especial de Prestación de Asistencia Sanitaria', 'Sanitas / Adeslas'],
      estimatedResolutionTime: 'Confirm timing with the responsible office',
    },
    {
      id: 'es-housing-padron',
      question: 'What is the "Padrón" and why is it the foundation of all expat legal life in Spain?',
      category: 'housing',
      categoryLabel: 'Housing & Settling In',
      hurdleSeverity: 'Low',
      shortSummary: 'The padrón records where you usually live. It is distinct from immigration permission.',
      detailedAnswer: 'Ask the local council for current evidence requirements. A rental contract, proof of occupancy or owner authorisation may be requested. A registration certificate can help support health or school applications.',
      actionableChecklist: ['Check the appointment process with your town hall.', 'Bring identity and address evidence.', 'Request a certificate and check renewal requirements.'],
      keyAgenciesOrForms: ['Ayuntamiento (Oficina de Atención Ciudadana)', 'Certificado de Empadronamiento', 'Contrato de Arrendamiento'],
      estimatedResolutionTime: 'Confirm timing with the responsible office',
    }
  ],

  thailand: [
    {
      id: 'th-banking-retirement',
      question: 'How do I open a Thai bank account and satisfy the 800,000 THB seasoned deposit requirement?',
      category: 'banking',
      categoryLabel: 'Banking & Money',
      hurdleSeverity: 'Moderate',
      shortSummary: "On the deposit route, ask Immigration about the THB 800,000 balance, seasoning and evidence for your extension. Bank onboarding and branch requirements vary.",
      detailedAnswer: "Order 242/2566, section 2.22: for the deposit route hold THB 800,000 for two months before filing and three months after approval. Keep at least THB 400,000 thereafter and restore the higher balance before the next qualifying period. Verify local evidence requirements.",
      actionableChecklist: [
        'Transfer funds via international SWIFT or Wise with the transaction code showing "International Funds Transfer" to secure a bank foreign exchange certificate (FET)',
        'Keep your physical blue bank passbook updated at branch automatic updating machines weekly',
        'Obtain a formal letter from the bank branch manager confirming account balance and 2-month seasoning 24 hours prior to your Immigration appointment',
        'Enable mobile banking (e.g., K-Plus or Bangkok Bank Bualuang) for QR-code payments (PromptPay), which is the primary payment method across Thailand'
      ],
      keyAgenciesOrForms: ['Bangkok Bank / Kasikorn Bank', 'Thai Immigration Bureau (Tor Mor 7)', 'Bank Seasoning Statement Letter'],
      estimatedResolutionTime: '2 to 5 business days once in Thailand'
    },
    {
      id: 'th-tax-remittance-rule',
      question: 'What is the new Thai Revenue Department rule regarding foreign income remittances for retirees?',
      category: 'taxes',
      categoryLabel: 'Taxes & Residency',
      hurdleSeverity: 'High',
      shortSummary: "Count 180 days or more in a calendar year. Assessable foreign income earned from 2024 while Thai resident may be taxable when remitted, even later. Separate principal and earlier income. Check treaty credits and route-specific relief.",
      detailedAnswer: "Keep bank records that trace each transfer to the year and source of the underlying funds. Check treaty residence and pension classification before remitting.",
      actionableChecklist: [
        'Distinguish between pre-2024 accumulated savings and post-2024 assessable income when remitting funds to Thailand',
        'Confirm any exemption under current Thai law and applicable treaties before transferring foreign income',
        'Check whether your visa category qualifies for Royal Decree No. 743 (LTR foreign-income exemption)',
        'Consult a licensed cross-border tax advisor regarding bilateral Double Taxation Agreements',
        'U.S. persons only: verify annual IRS Form 1040 and FinCEN 114 (FBAR) obligations for aggregate foreign balances exceeding US$10,000'
      ],
      keyAgenciesOrForms: ['Thai Revenue Department (rd.go.th — Paw 161/2566 & Paw 162/2566)', 'Royal Decree No. 743 (LTR)', 'Thai Tax ID Number (TIN)'],
      estimatedResolutionTime: '1 to 2 months for tax profile review'
    },
    {
      id: 'th-language-bureaucracy',
      question: 'Can I get by with English in Thailand, and how do I handle mandatory 90-day reporting and TM30 rules?',
      category: 'language',
      categoryLabel: 'Language & Bureaucracy',
      hurdleSeverity: 'Moderate',
      shortSummary: 'English is fluent in top international hospitals and tourist hubs, but Immigration Bureau interactions (TM30 and 90-day reports) are bureaucratic and best managed through online portals or local visa agencies.',
      detailedAnswer: 'In destinations like Bangkok, Chiang Mai, Phuket, and Hua Hin, you can manage daily life comfortably in English. Supermarkets (Tops, Villa Market), private hospitals, and expat restaurants cater extensively to foreigners. However, Thai immigration laws require two strict reporting rituals: the TM30 (notification of residence address filed by your landlord within 24 hours of arrival) and the 90-Day Report (notifying immigration of your ongoing stay). Missing a 90-day report incurs a 2,000 THB fine. While both can be submitted online via the Immigration Bureau e-services portal, technical glitches are frequent, leading many retirees to pay a local visa agency ~500–1,000 THB ($15–$30) to handle queues.',
      actionableChecklist: [
        'Obtain a signed TM30 receipt slip from your landlord immediately upon moving into any condo or house',
        'Mark your calendar 15 days before every 90-day reporting deadline to submit online or through an agent',
        'Learn basic Thai numbers, polite particles (khrap/kha), and food vocabulary to build warm relationships with local vendors',
        'Use Google Translate’s camera feature for reading utility bills (PEA electricity and MWA water)'
      ],
      keyAgenciesOrForms: ['Thai Immigration Bureau', 'TM30 Address Notification', 'TM47 (90-Day Report Form)'],
      estimatedResolutionTime: 'Immediate adaptation with agency backup'
    },
    {
      id: 'th-healthcare-insurance',
      question: 'What are the mandatory health insurance requirements for Thai retirement visas, and how good is local healthcare?',
      category: 'healthcare',
      categoryLabel: 'Healthcare & Prescriptions',
      hurdleSeverity: 'Moderate',
      shortSummary: "O-A applicants should confirm accepted coverage with their embassy. Bern lists USD 100,000 or THB 3 million. Other O, extension and LTR routes have distinct requirements. Obtain written acceptance, exclusions and renewal terms.",
      detailedAnswer: "Check outpatient limits, chronic illness exclusions, age at renewal and transfer costs. Request pre-authorisation before planned private care.",
      actionableChecklist: [
        'If over age 70, consider applying for the Non-O visa inside Thailand to avoid age-based insurance premium spikes or exclusions required by the Non-OA visa',
        'Keep a local emergency card in Thai listing your blood type, chronic allergies, and private hospital choice',
        'Maintain a private inpatient deductible policy (e.g., LMG, Pacific Cross, or Cigna Global) to guard against catastrophic medical events',
        'Bring an international prescription for any controlled medications (e.g., sleep aids, ADHD medications) to clear customs inspection at Suvarnabhumi'
      ],
      keyAgenciesOrForms: ['Thai General Insurance Association (TGIA)', 'Bumrungrad / Bangkok Hospital Network', 'Thai FDA (Controlled Drugs)'],
      estimatedResolutionTime: 'Policy issuance within 48 hours'
    },
    {
      id: 'th-housing-condos',
      question: 'Can foreigners buy property in Thailand, and what are the rules for renting a condo?',
      category: 'housing',
      categoryLabel: 'Housing & Settling In',
      hurdleSeverity: 'Moderate',
      shortSummary: 'Foreigners can own condominiums freehold under the 49% foreign quota rule, but cannot own land freehold. For landlords operating 3+ residential units (OCPB B.E. 2568, eff. Sept 4, 2025), deposit + advance rent combined are capped at 3 months’ rent with a 7-day refund window.',
      detailedAnswer: 'Under the Thai Condominium Act, foreigners may legally own up to 49% of the total saleable area of a condominium building freehold in their own individual name, provided purchase funds were transferred into Thailand as foreign currency with a Foreign Exchange Transaction (FET) certificate. Foreigners cannot own freehold land. For retirees, leasing a modern, fully furnished condo is typically the most flexible option. Under OCPB Notification B.E. 2568 (effective Sept 4, 2025), landlords renting 3+ residential units face a combined 3-month cap on deposit + advance rent, a 7-day deposit refund deadline, government-rate utility billing, and a statutory early-exit right after 50% of the lease term (30 days’ written notice). Private landlords (1–2 units) follow the Civil and Commercial Code.',
      actionableChecklist: [
        'Rent for at least 12 months before considering purchasing real estate to experience seasonal burning season (smog in northern Thailand Feb–April) and monsoon rains',
        'Ensure the condominium management office (*Juristic Office*) supports foreign tenant TM30 filings',
        'Verify electricity rates: ensure you are billed at the government rate (~4–5 THB per unit) rather than inflated landlord rates',
        'Take detailed move-in photos and video of all furnished items and air conditioning units'
      ],
      keyAgenciesOrForms: ['Land Department (Krom Thidin)', 'Condominium Juristic Person', 'Foreign Exchange Transaction (FET) Form'],
      estimatedResolutionTime: '1 to 2 weeks for condo search and move-in'
    }
  ],

  'costa-rica': [
    {
      id: 'cr-banking-dimex',
      question: 'How do I open a bank account in Costa Rica as a foreign retiree, and what is a DIMEX card?',
      category: 'banking',
      categoryLabel: 'Banking & Money',
      hurdleSeverity: 'Moderate',
      shortSummary: 'You need your DIMEX (Documento de Identidad Migratoria para Extranjeros) or temporary expediente to open a full account at state banks like BCR or private banks like BAC Credomatic.',
      detailedAnswer: 'Costa Rican banks follow stringent Know Your Customer (KYC) and anti-money laundering regulations. As a tourist, you can only open limited-tier accounts (*cuenta simplificada*) with low deposit caps. Once you submit your Pensionado residency application, Migración issues an *expediente* file number, and upon approval, you receive your biometric DIMEX residency card. With a DIMEX, opening a dual-currency (USD and Costa Rican Colones) account at Banco de Costa Rica (BCR), Banco Nacional (BNCR), or BAC Credomatic is straightforward. Banks will require a certified letter verifying your minimum $1,000 USD monthly pension.',
      actionableChecklist: [
        'Open a dual-currency (USD/CRC) account so you can hold US dollars and pay local utilities in colones without repeated conversion losses',
        'Carry an official letter of pension certification authenticated by the issuing agency and apostilled',
        'Use SINPE Móvil (Costa Rica’s ubiquitous instant smartphone bank transfer protocol) for daily payments at farmer markets and tradespeople',
        'Keep US bank accounts with Charles Schwab or Fidelity for zero-fee international ATM withdrawals at BCR ATMs'
      ],
      keyAgenciesOrForms: ['Dirección General de Migración y Extranjería (DIMEX)', 'Banco de Costa Rica (BCR) / BAC Credomatic', 'SINPE Móvil'],
      estimatedResolutionTime: '2 to 3 weeks after receiving DIMEX'
    },
    {
      id: 'cr-tax-territorial',
      question: 'Is it true that Costa Rica has a territorial tax system and does not tax foreign retirement pensions?',
      category: 'taxes',
      categoryLabel: 'Taxes & Residency',
      hurdleSeverity: 'Low',
      shortSummary: 'Yes. Costa Rica operates a pure territorial tax system: income earned outside Costa Rica (such as foreign pensions, 401(k) distributions, and US dividends) is 100% tax-free in Costa Rica.',
      detailedAnswer: 'One of Costa Rica’s greatest fiscal advantages for retirees is its strict territorial tax regime. Under Article 1 of the Costa Rican Income Tax Law, only income generated from goods, assets, or services rendered within the geographical territory of Costa Rica is subject to taxation. Therefore, US Social Security, private company pensions, UK state pensions, overseas brokerage portfolios, and rental income from properties outside Costa Rica are completely exempt from Costa Rican income tax. However, US citizens remain subject to US worldwide taxation and must continue filing IRS Form 1040 and FBAR FinCEN 114 annually.',
      actionableChecklist: [
        'Retain documentation confirming that your income sources originate strictly outside Costa Rican territory',
        'Do not engage in local salaried employment, as Pensionado visa status prohibits working for a Costa Rican employer',
        'File your US expat taxes annually: claim standard deductions or foreign housing considerations as applicable',
        'Be aware of Costa Rica’s annual municipal property tax (extremely low, typically 0.25% of assessed fiscal value)'
      ],
      keyAgenciesOrForms: ['Ministerio de Hacienda (Tributación Directa)', 'Ley de Impuesto sobre la Renta (Ley 7092)', 'IRS Form 1040 / FBAR'],
      estimatedResolutionTime: 'No local income tax declaration required for foreign pension earners'
    },
    {
      id: 'cr-language-spanish',
      question: 'Can I retire in Costa Rica without speaking fluent Spanish, and how do I navigate government offices?',
      category: 'language',
      categoryLabel: 'Language & Bureaucracy',
      hurdleSeverity: 'Moderate',
      shortSummary: 'English is widespread in tourist and expat centers (Escazú, Atenas, Guanacaste), but immigration, Caja healthcare, and municipal agencies operate strictly in Spanish.',
      detailedAnswer: 'Costa Ricans (*Ticos*) are famously warm, polite, and patient with foreigners trying to communicate. In expat strongholds like the Central Valley (Escazú, Santa Ana, Atenas, Grecia) and coastal hubs (Tamarindo, Jacó), many doctors, dentists, and bankers speak English. However, government bureaucracy at Migración, the CCSS (Caja), and the municipal *municipalidad* is conducted exclusively in Spanish. Hiring an immigration attorney or reputable bilingual relocation specialist (*tramitador*) is standard practice to navigate appointments and filings without delays.',
      actionableChecklist: [
        'Engage an accredited bilingual immigration attorney registered with the Costa Rican Bar (Colegio de Abogados)',
        'Learn essential courteous phrases: "Pura vida", "Con mucho gusto", and formal greetings before beginning any official conversation',
        'Download the WhatsApp app immediately—WhatsApp is the standard communication tool for all businesses, doctors, and utilities in Costa Rica',
        'Attend local conversational Spanish courses to integrate into neighborhood community associations (*ASADA* water boards)'
      ],
      keyAgenciesOrForms: ['Colegio de Abogados de Costa Rica', 'Dirección General de Migración', 'Local Municipalidades'],
      estimatedResolutionTime: 'Bilingual representation immediate; 6 months for day-to-day conversational ease'
    },
    {
      id: 'cr-healthcare-caja',
      question: 'Is joining the CCSS (Caja) public healthcare system mandatory for retirees in Costa Rica?',
      category: 'healthcare',
      categoryLabel: 'Healthcare & Prescriptions',
      hurdleSeverity: 'Moderate',
      shortSummary: 'Yes, enrollment in the CCSS (Caja Costarricense de Seguro Social) is mandatory once your Pensionado residency is approved. Monthly payments are roughly 7%–10% of your reported pension.',
      detailedAnswer: 'Under Costa Rican immigration law, all approved legal residents (including Pensionados) must register with and pay monthly dues to the Caja Costarricense de Seguro Social (CCSS). The monthly contribution is calculated as a sliding percentage (typically 7%–10%) of the monthly pension income declared on your residency application (e.g., ~$70–$100/mo on a $1,000 monthly pension). The Caja covers all doctor visits, hospitalization, surgeries, and prescriptions with zero copayments. While the Caja is fantastic for emergencies and maintenance drugs, waiting lists for elective procedures can be long, so many retirees blend Caja coverage with private pay-as-you-go visits at private hospitals like CIMA or Clínica Bíblica.',
      actionableChecklist: [
        'Enroll at your local CCSS clinic (EBAIS) immediately upon receiving your DIMEX card to get your carnét',
        'Fill maintenance prescription medications at your local EBAIS pharmacy for free under your Caja coverage',
        'Budget for private out-of-pocket specialist consultations ($70–$120) at CIMA or Clínica Bíblica for rapid second opinions',
        'Keep private international catastrophic insurance if you desire medical evacuation back to North America'
      ],
      keyAgenciesOrForms: ['CCSS (Caja Costarricense de Seguro Social)', 'EBAIS (Equipos Básicos de Atención Integral)', 'Hospital CIMA / Clínica Bíblica'],
      estimatedResolutionTime: 'Enrollment takes 1 to 2 weeks after receiving DIMEX'
    },
    {
      id: 'cr-housing-renting',
      question: 'Why should I rent for a year before buying property in Costa Rica, and what are the microclimates?',
      category: 'housing',
      categoryLabel: 'Housing & Settling In',
      hurdleSeverity: 'Moderate',
      shortSummary: 'Costa Rica has over a dozen microclimates, distinct rainy seasons, and real estate quirks. Renting for 12 months prevents buyer remorse and ensures you understand water availability and road access.',
      detailedAnswer: 'Costa Rica’s geography creates extreme microclimates within a 20-minute drive: Atenas is sunny and temperate (75°F–85°F), Heredia is cool and breezy (65°F–75°F), while Guanacaste is hot and dry (90°F+), and the South Pacific is lush and humid with intense seasonal rains (*invierno* from May to November). Furthermore, Costa Rican property law has nuances like concession beachfront land (the first 200 meters of maritime zone cannot be owned fee-simple). Renting for a year lets you experience both the green/rainy season and the dry season, test your local water board (*ASADA*) reliability, and inspect road infrastructure during heavy downpours.',
      actionableChecklist: [
        'Never purchase real estate until you have lived in the specific neighborhood through both the dry season and peak rainy season (October/November)',
        'Check water availability letter (*carta de agua*) from the local ASADA before signing any long-term lease or purchase contract',
        'Verify high-speed fiber-optic internet availability at the exact street address, as speeds vary dramatically across hillsides',
        'Use reputable bilingual real estate attorneys who will run title searches on the Registro Nacional'
      ],
      keyAgenciesOrForms: ['Registro Nacional de Costa Rica', 'ASADA (Local Water Administration)', 'Municipal Land Zoning (Plan Regulador)'],
      estimatedResolutionTime: '2 to 4 weeks for rental search; 12-month scouting phase advised'
    }
  ],

  panama: [
    {
      id: 'pa-banking-account',
      question: 'How do I open a bank account in Panama with the Pensionado Visa?',
      category: 'banking',
      categoryLabel: 'Banking & Money',
      hurdleSeverity: 'High',
      shortSummary: 'Panama has strict anti-money laundering banking standards. You need your approved visa certificate, certified bank reference letters from home, and tax returns for Banco General or Banistmo.',
      detailedAnswer: 'Because Panama is an international banking center with intense regulatory scrutiny, opening a personal bank account involves thorough document vetting. Most expat retirees open accounts at Banco General, Banistmo, or Bac Credomatic with the assistance of their immigration attorney. The US dollar is legal tender in Panama (circulating as Balboas at 1:1), which eliminates foreign currency exchange risk entirely for North American retirees. Banks require two original reference letters from your home bank, proof of your $1,000/month government or lifetime corporate pension, and tax returns.',
      actionableChecklist: [
        'Request written bank reference letters on official letterhead from your home bank before traveling to Panama',
        'Have your immigration attorney accompany you or introduce you directly to the bank’s expatriate account officer',
        'Benefit from zero exchange rate fees: Panama uses the USD for all paper bills and everyday transactions',
        'Set up online banking with token authentication for local ACH utility bill payments'
      ],
      keyAgenciesOrForms: ['Superintendencia de Bancos de Panamá (SBP)', 'Banco General / Banistmo', 'IRS Form W-9 (FATCA)'],
      estimatedResolutionTime: '2 to 4 weeks'
    },
    {
      id: 'pa-tax-pensionado-benefits',
      question: 'What are the legendary Panama Pensionado discounts and how does territorial taxation apply?',
      category: 'taxes',
      categoryLabel: 'Taxes & Residency',
      hurdleSeverity: 'Low',
      shortSummary: 'Panama operates a territorial tax system (zero tax on foreign income) and grants retirees world-famous statutory discounts (50% off movies, 25% off power/water, 15% off hospital bills).',
      detailedAnswer: 'Panama taxes only income produced inside its borders. Foreign pensions, offshore investment portfolios, and overseas annuities are 100% tax-free under Panamanian law. Moreover, Panama’s Law 6 of 1987 created the most generous retiree discount program in the world. Pensionados presenting their card are legally entitled to: 50% off movies, concerts, and sporting events; 30% off bus, train, and boat transit; 25% off domestic and international airline tickets departing Panama; 25% off monthly electric and water utility bills; 20% off doctor consultations; and 15% off hospital bills. Furthermore, new residents receive a one-time duty-free exemption on importing up to $10,000 in household goods and a tax-free vehicle import every two years.',
      actionableChecklist: [
        'Present your Pensionado visa card at restaurants, movie theaters, and clinics to automatically claim statutory discounts',
        'Take your electric (ENSA or Naturgy) and IDAAN water bills to customer service along with your Pensionado card for a 25% reduction',
        'Book international Copa Airlines flights departing Panama City at their physical ticket counter to claim your 25% discount',
        'US citizens still file annual IRS 1040 and FBAR FinCEN 114 reporting'
      ],
      keyAgenciesOrForms: ['Dirección General de Ingresos (DGI)', 'Ley 6 de 1987 (Pensionado Discounts)', 'Servicio Nacional de Migración'],
      estimatedResolutionTime: 'Discounts active immediately upon receiving Pensionado ID card'
    },
    {
      id: 'pa-language-lifestyle',
      question: 'Is English sufficient in Panama City and Boquete, and where is Spanish necessary?',
      category: 'language',
      categoryLabel: 'Language & Bureaucracy',
      hurdleSeverity: 'Low',
      shortSummary: 'English is widely spoken in the financial and medical sectors of Panama City and the mountain haven of Boquete, but Spanish is needed for government and interior towns.',
      detailedAnswer: 'Due to the historic US administration of the Panama Canal Zone, Panama has deep historical ties with the English language. In Panama City’s banking district and top hospitals (e.g., Pacifica Salud - Johns Hopkins affiliated) and in premier retirement enclaves like Boquete and Coronado, English is spoken by many professionals, doctors, and business owners. However, municipal services, transit police, local markets, and domestic contractors in rural areas speak Spanish. Learning basic conversational Spanish is warmly appreciated and will help you negotiate goods and services effectively.',
      actionableChecklist: [
        'Join established community organizations like the Boquete Community Players or Coronado Expat Club for English peer support',
        'Hire a bilingual relocation assistant or attorney for all official dealings with Migración and the Transit Authority (ATTT)',
        'Use ride-hailing apps like Uber in Panama City, which eliminates language miscommunications with taxi drivers',
        'Practice everyday Spanish for ordering groceries, speaking with building security, and communicating with repair tradespeople'
      ],
      keyAgenciesOrForms: ['Servicio Nacional de Migración', 'Autoridad del Tránsito y Transporte Terrestre (ATTT)'],
      estimatedResolutionTime: 'Smooth transition in expat hubs; basic Spanish learned within 6 months'
    },
    {
      id: 'pa-healthcare-hopkins',
      question: 'What is the quality of healthcare in Panama, and how does the Johns Hopkins affiliation work?',
      category: 'healthcare',
      categoryLabel: 'Healthcare & Prescriptions',
      hurdleSeverity: 'Low',
      shortSummary: 'Panama City boasts Hospital Pacífica Salud (affiliated with Johns Hopkins Medicine International) and Hospital Punta Pacífica, providing US-standard care at 50% to 70% lower prices.',
      detailedAnswer: 'Panama has some of the highest-rated medical facilities in Latin America. Pacífica Salud in Punta Pacífica is affiliated with Johns Hopkins Medicine International, and Hospital Nacional and Clínica San Fernando are JCI-accredited. Most senior specialists completed fellowships in the US or Europe and speak fluent English. While Medicare does not pay for services in Panama, local private health insurance plans (e.g., Blue Cross Blue Shield Panama, Worldwide Medical, or Palig) cost $100–$220/month for seniors, with rapid access to specialists. Retirees in Boquete have access to modern private clinics in nearby David (35 minutes away) such as Hospital Mae Lewis.',
      actionableChecklist: [
        'Bring thorough medical files and current prescription lists with chemical drug names to your initial physician visit',
        'Sign up for local health insurance or maintain an international private policy (GeoBlue, Cigna, or Allianz)',
        'Take advantage of the mandatory 15% to 20% Pensionado discount on medical consultations and pharmacy purchases',
        'Check pharmacy availability for specialized medications at Arrocha or Metro pharmacies'
      ],
      keyAgenciesOrForms: ['Hospital Pacífica Salud (Johns Hopkins Affiliate)', 'Hospital Mae Lewis (David)', 'Farmacias Arrocha'],
      estimatedResolutionTime: 'Immediate access upon arrival'
    },
    {
      id: 'pa-housing-renting',
      question: 'What should I know about renting in Boquete vs Coronado vs Panama City?',
      category: 'housing',
      categoryLabel: 'Housing & Settling In',
      hurdleSeverity: 'Moderate',
      shortSummary: 'Each region offers a completely different lifestyle: mountain spring-like weather in Boquete, coastal beach condos in Coronado, and cosmopolitan high-rises in Panama City.',
      detailedAnswer: 'Choosing where to live in Panama depends on your climate preference. Boquete (Chiriquí province) sits at 3,500+ feet in the highlands, offering year-round temperatures of 65°F–78°F, fresh breezes, and organic coffee farms. Coronado on the Pacific coast offers a beach resort lifestyle with warm temperatures (85°F–90°F) and golf courses, just 75 minutes from Panama City. Panama City (Avenida Balboa, San Francisco, Casco Viejo) offers high-rise skyline living, world-class dining, and proximity to major hospitals. Leases are typically 12 months with 1 month deposit and 1 month advance rent.',
      actionableChecklist: [
        'Spend a 2-week trial stay in both Boquete and the Pacific beaches to decide between highland spring vs tropical heat',
        'Ensure lease agreements stipulate who pays the building administration fee (PH maintenance fee)',
        'Verify that the property has a backup water tank (*tanque de reserva*) and backup power generator, especially in coastal or mountain areas',
        'Never purchase real estate on your first trip; rent for at least one year through both rainy and dry seasons'
      ],
      keyAgenciesOrForms: ['Junta Administradora PH (Propiedad Horizontal)', 'Registro Público de Panamá'],
      estimatedResolutionTime: '2 to 3 weeks for rental search'
    }
  ]
};

/**
 * Universal fallback FAQ generator for any country not explicitly detailed above.
 * Populates deep, factual, tailored answers addressing banking, tax residency,
 * language barriers, healthcare, and housing nuances based on empirical country metadata.
 */
export function getFaqsForCountry(country: Country): PreRetirementFaqItem[] {
 if(country.id==='ireland') return ie.tabs.faq.pages.map(([question,answer,action],i)=>({hurdleSeverity:'Moderate',keyAgenciesOrForms:i?['Revenue']:['ISD'],id:'ie-faq-'+i,question,category:i?'tax':'housing',categoryLabel:i?'Pensions and tax':'Residence',shortSummary:answer,detailedAnswer:answer,actionableChecklist:[action],estimatedResolutionTime:'Depends on route'}))
 const value=originalgetFaqsForCountry(country)
 if(country.id==='switzerland')return value.map(item=>{
 const q=item.question.toLowerCase()
 const fact=(id:string)=>ch.cards.find(c=>c.key===id)!.text
 if(q.includes('tax residency'))return {...item,shortSummary:'Check domicile and days worked from arrival.',detailedAnswer:fact('CH-04-01')+' '+fact('CH-04-03'),actionableChecklist:['Review tax status before relocating.','Document each payment and day of presence.','Check the relevant treaty.']}
 if(q.includes('bank account'))return {...item,shortSummary:'Check residence and document requirements with your bank.',detailedAnswer:fact('CH-04-04'),actionableChecklist:['Check local account eligibility.','Confirm proof of address and pension evidence.','Check applicable tax forms and authentication.']}
 if(q.includes('renting'))return {...item,shortSummary:fact('CH-06-02'),detailedAnswer:fact('CH-06-01')}
 return item
 })
 if(country.id==='austria'){
 const notes=[
 ['Ask the bank what it accepts for identity, address and tax residence.','A passport, proof of address, source of pension income and tax identification details may be requested. Ask about non-resident access, video identification and fees for incoming transfers.','Prepare statements and a pension decision.','Check tax self-certification for each jurisdiction.','Compare transfer quotes before sending funds.'],
 ['Tax residence may start when a home is available.','Document the first date your home was available and time spent in Austria. Confirm whether the six-month rule applies from arrival. Check the relevant treaty if both states claim residence. Separate private pensions, public service and social insurance.','Check residence before moving or taking a lease.','Find the relevant treaty article for each payment.','Retain withholding statements and check relief procedures.'],
 ['German is the practical starting point for administration.','English availability varies by office. Ask in advance which documents need certified translation. An informal interpreter at an appointment does not replace required language evidence.','Prepare a German address card.','Confirm accepted language certificates.','Arrange interpretation for medical visits.'],
 ['Confirm the insurer and provider before relying on home-country cover.','A foreign pension does not by itself establish Austrian insurance. Check coordination and registration with the competent institution, and whether each dependant qualifies. A visitor card cannot substitute for settlement cover.','Confirm the policy territory and waiting periods.','Check medicine import limits before packing.','Identify a contracted doctor and backup pharmacy.'],
 ['Test the neighbourhood before buying.','Compare a lease with ownership using maintenance, transaction costs, accessible transport and winter heating. Check local foreign ownership restrictions and any permissions before paying a reservation fee.','Request a draft lease or purchase contract.','Confirm title and agent authority independently.','Document defects and meter readings.']]
 const offices=[['Receiving bank','Austrian Financial Market Authority'],['Finanzamt Österreich','Treaty partner tax authority'],['Austrian representation','Residence authority'],['ÖGK','Home insurance institution'],['Municipal registration office','Tenancy advice service']]
 const examples=[
 'For example, before moving a pension, ask whether the account can accept the payment currency, how a name mismatch is handled and how to restore access if you change phone numbers. Keep an alternative means of payment until the first transfer clears.',
 'Build a timeline with the keys handover date, first overnight stay, moving date and first payment from each source. Keep these alongside residence certificates. A tax treaty may assign taxing rights differently for government service and a private employer pension.',
 'For a lease appointment, prepare a bilingual list of rent, service costs, deposit and notice terms. Ask for the draft ahead of time. For an immigration appointment, check how recent each certificate must be and which office accepts it.',
 'Before a repeat prescription runs out, give the clinic the active ingredient, strength, dose and last dispensing date. Ask whether the first appointment requires a referral and what you would pay if insurance is still pending. Check separate arrangements for dental care.',
 'A primary lease and a sublet have different counterparties. For a sublet verify the head tenant’s right to sublet, the remaining term and the person who signs your address form. Compare fixed and open-ended terms, including the cost of leaving early.']
 return value.map((v,i)=>i>=notes.length?v:{...v,shortSummary:notes[i][0],detailedAnswer:notes[i][1]+" "+examples[i],keyAgenciesOrForms:offices[i],actionableChecklist:notes[i].slice(2),estimatedResolutionTime:'Confirm with the relevant office'})
 }
 const r=six[country.id]
 if(!r)return value
 const b=scenario(country.id)

 return value.map(item=>{

  if(country.id in fiveEditions && ['banking','language','housing'].includes(item.category)){
    const answer=item.category==='housing'?r.checks![0]:item.category==='language'?'Prepare a written address, medicine list and appointment questions in the local language. Ask whether a certified interpreter is required.':'Ask the chosen branch which identification, proof of address and tax records it accepts for your residence status.'
    return {...item,shortSummary:answer,detailedAnswer:item.category==='housing'?r.costCheck:'Keep a copy of the written response with your appointment confirmation.',actionableChecklist:['Confirm the document list directly.', 'Keep originals secure.'],keyAgenciesOrForms:['Receiving provider'],estimatedResolutionTime:'Depends on the appointment'}
  }
  if(['italy','france','ecuador'].includes(country.id)&&item.category==='language')return {...item,question:'How can I prepare for local appointments?',shortSummary:'Ask in advance which languages the office can accommodate.',detailedAnswer:'Prepare your address, current medicines and key questions in '+country.language+'. For legal or medical decisions, check whether the provider requires a qualified interpreter or certified translation.',actionableChecklist:['Confirm interpreter availability.','Ask which documents need translation.'],keyAgenciesOrForms:['Receiving office or clinic'],estimatedResolutionTime:'Before booking'}
  if(r.tax && item.category==='taxes')return {...item,question:'What affects my tax residence?',shortSummary:r.tax,detailedAnswer:'Record the dates, source of each payment and location where you work. Check how any treaty applies to private and public pensions separately.',actionableChecklist:['Keep travel dates and tax certificates.','Review both filing calendars with a qualified adviser.'],keyAgenciesOrForms:['Local tax authority','Treaty applicable to your circumstances'],estimatedResolutionTime:'Before the move and at each year end'}
  if(r.tax && item.category==='healthcare')return {...item,question:'How should I arrange medical cover?',shortSummary:r.safety,detailedAnswer:country.lifestyle.publicHealthcareAccess,actionableChecklist:['Check eligibility and waiting periods.', 'Confirm cover directly with a local provider.'],keyAgenciesOrForms:['Insurer and treating clinic'],estimatedResolutionTime:'Before arrival'}
  if(item.category==='healthcare')return {...item,detailedAnswer:country.lifestyle.publicHealthcareAccess+' '+r.safety,
   actionableChecklist:['Confirm registration and contributions.', 'Obtain written insurance terms.', 'Locate an emergency department.']}
  if(item.category==='housing')return {...item,detailedAnswer:r.cities.map(c=>c.name+': '+c.text).join(' ')}
  return item
 })

 return value
}
function originalgetFaqsForCountry(country: Country): PreRetirementFaqItem[] {
  // If specific curated entries exist for this country, use them!
  if (COUNTRY_SPECIFIC_FAQS[country.id]) {
    return COUNTRY_SPECIFIC_FAQS[country.id];
  }

  // Otherwise, construct dynamic, deep country-specific FAQ items using empirical metadata
  const isTerritorial = [
    'malaysia', 'philippines', 'ecuador', 'panama', 'costa-rica',
    'nicaragua', 'paraguay', 'honduras', 'belize', 'guatemala',
    'mauritius', 'georgia', 'singapore', 'bahamas', 'el-salvador',
    'sri-lanka', 'cambodia', 'laos', 'united-arab-emirates', 'south-africa',
    'fiji', 'st-kitts-and-nevis', 'cayman-islands', 'saint-lucia',
    'grenada', 'antigua-and-barbuda', 'bermuda', 'seychelles',
    'monaco', 'vanuatu', 'maldives', 'turks-and-caicos',
    'dominica', 'oman', 'cape-verde', 'jordan', 'kenya', 'tanzania', 'french-polynesia'
  ].includes(country.id);
  const isEurope = country.region === 'Europe';
  const isAsia = country.region === 'Southeast Asia';

  return [
    {
      id: `${country.id}-banking`,
      question: `How do foreign retirees open a local bank account in ${country.name}?`,
      category: 'banking',
      categoryLabel: 'Banking & Money',
      hurdleSeverity: 'Moderate',
      shortSummary: `You will need your local tax ID/foreigner registration number, passport, proof of retirement income, and FATCA compliance documentation.`,
      detailedAnswer: `To open a retail bank account in ${country.name}, financial institutions typically require proof of legal stay (such as ${country.visa.retirementVisaName}), a local tax identification number, and proof of overseas pension or passive income${country.visa.minimumIncomeUSD > 0 ? ` meeting the stated threshold (about US$${country.visa.minimumIncomeUSD.toLocaleString('en-US')}/month; FX reference Dec 2026)` : ''}. Due to international anti-money laundering (AML) rules, U.S. persons only should expect to complete IRS Form W-9 (FATCA). Multi-currency transfer services can reduce foreign exchange spreads when converting into ${country.currency}.`,
      actionableChecklist: [
        `Obtain your local taxpayer identification number and visa residency certificate in ${country.name}`,
        `Prepare 3 to 6 months of certified bank statements from your home country proving regular retirement income`,
        `Set up a Wise or OFX account to transfer funds into ${country.currency} without high traditional bank spreads`,
        `Keep home credit cards and bank accounts open with a reliable 2FA authentication method (physical SIM or VoIP)`
      ],
      keyAgenciesOrForms: [`Central Bank of ${country.name}`, 'IRS Form W-9 (FATCA)', 'Local Commercial Banking Bureau'],
      estimatedResolutionTime: '2 to 3 weeks'
    },
    {
      id: `${country.id}-taxes`,
      question: `What are the tax residency rules in ${country.name}, and will my foreign retirement income be taxed?`,
      category: 'taxes',
      categoryLabel: 'Taxes & Residency',
      hurdleSeverity: 'High',
      shortSummary: isTerritorial
        ? `${country.name} may apply territorial or conditional foreign-income rules depending on residency status, remittance timing, and visa category. Check with the official tax authority. This is general information, not tax advice.`
        : `Tax residency in ${country.name} generally depends on day count (commonly 182–183+ days) or economic ties, potentially taxing worldwide income subject to Double Taxation Agreements. Check with the official tax authority. This is general information, not tax advice.`,
      detailedAnswer: `${country.name}’s tax rules generally determine residency by physical presence (verify the exact statutory day-count with the official tax authority) or center of vital interests. ${country.visa.taxStatus} Bilateral Double Taxation Agreements (DTAs), where in force, may reduce double taxation. U.S. persons only remain subject to annual U.S. filing rules and FinCEN Form 114 (FBAR) if aggregate foreign accounts exceed US$10,000. This is general information, not tax advice.`,
      actionableChecklist: [
        `Consult a cross-border international tax advisor prior to completing your 183rd day in ${country.name}`,
        `Review the bilateral Double Taxation Agreement between your home country and ${country.name}`,
        `Retain formal bank statements and pension remittance records to claim Foreign Tax Credits (FTC)`,
        `US Citizens: maintain compliance with annual FBAR (FinCEN 114) and FATCA (Form 8938) filings`
      ],
      keyAgenciesOrForms: [`National Tax Authority of ${country.name}`, 'Bilateral Double Tax Treaty (DTT)', 'FinCEN Form 114 (FBAR)'],
      estimatedResolutionTime: 'Annual tax filing window; pre-move consultation advised'
    },
    {
      id: `${country.id}-language`,
      question: `How steep is the language barrier in ${country.name}, and what are the tips for overcoming it?`,
      category: 'language',
      categoryLabel: 'Language & Bureaucracy',
      hurdleSeverity: country.lifestyle.englishProficiency === 'Very High' || country.lifestyle.englishProficiency === 'High' ? 'Low' : 'Moderate',
      shortSummary: `English proficiency is rated as "${country.lifestyle.englishProficiency}" in ${country.name}. While English is common in private medical hubs and expat towns, civil bureaucracy requires local language or a bilingual representative.`,
      detailedAnswer: `In ${country.name}, the primary language is ${country.language}. For everyday activities in international expat hubs and private clinics, you will find substantial English capability. However, legal procedures, town hall registrations, civil court documents, and immigration appointments are strictly conducted in the official language. Engaging an accredited bilingual relocation specialist, gestor, or certified translator for administrative appointments prevents procedural roadblocks and paperwork rejection.`,
      actionableChecklist: [
        `Hire an accredited local bilingual representative or fixer for immigration and municipal appointments`,
        `Have all legal documents (background checks, birth certificates) sworn and apostilled with certified official translations`,
        `Utilize translation camera apps for daily consumer goods, road signs, and utility statements`,
        `Enroll in local language immersion courses—basic conversational courtesy builds enormous goodwill with local residents`
      ],
      keyAgenciesOrForms: ['Immigration & Civil Registry Bureau', 'Sworn Certified Translators Association'],
      estimatedResolutionTime: 'Immediate reliance on translators; 6–12 months for conversational baseline'
    },
    {
      id: `${country.id}-healthcare`,
      question: `Does Medicare work in ${country.name}, and how do retirees structure healthcare and prescriptions?`,
      category: 'healthcare',
      categoryLabel: 'Healthcare & Prescriptions',
      hurdleSeverity: 'Moderate',
      shortSummary: `US Medicare does NOT cover healthcare outside the United States. Retirees rely on private international insurance or local health coverage.`,
      detailedAnswer: `Neither Medicare Part A nor Part B generally reimburses routine medical costs incurred outside U.S. territory. ${country.lifestyle.healthcareSummary} ${country.lifestyle.publicHealthcareAccess} As a rough baseline for budgeting, this guide uses US$${country.costOfLiving.healthcareMonthlyUSD.toLocaleString('en-US')}/month for ${country.name}, though actual private health insurance premiums vary widely by age, preexisting conditions, deductible, and insurer. Check official insurer quotes and local visa mandates. For prescription medications, carry an adequate labeled supply alongside a physician’s letter listing generic chemical names and verify import rules with customs. This is general information, not medical advice.`,
      actionableChecklist: [
        `Maintain Medicare Part B if you anticipate returning to the US in the future to avoid lifelong penalty surcharges`,
        `Secure a private health insurance policy with emergency evacuation and repatriation coverage`,
        `Obtain written doctor notes specifying the international generic chemical names for all regular medications`,
        `Locate premier private hospital networks and emergency clinics in your chosen town in ${country.name}`
      ],
      keyAgenciesOrForms: [`Ministry of Health of ${country.name}`, 'Private International Health Insurance (Cigna/Allianz/GeoBlue)'],
      estimatedResolutionTime: 'Immediate private coverage; local enrollment within 30 days of residency'
    },
    {
      id: `${country.id}-housing`,
      question: `What are the practical hurdles when renting an apartment in ${country.name}?`,
      category: 'housing',
      categoryLabel: 'Housing & Settling In',
      hurdleSeverity: 'Moderate',
      shortSummary: `Always rent for 6 to 12 months before considering a property purchase. Be prepared to provide 1 to 2 months deposit and verify utility registrations.`,
      detailedAnswer: `In ${country.name}, monthly rent for a 1-bedroom apartment in city centers averages roughly US$${country.costOfLiving.rent1BedCenterUSD.toLocaleString('en-US')} (about US$${country.costOfLiving.rent1BedOutsideUSD.toLocaleString('en-US')} outside the center; FX reference Dec 2026). Many landlords require a 12-month lease with a security deposit of 1 to 2 months of rent. Renting for 6 to 12 months before buying allows you to test seasonal weather, transit access, and daily neighborhood dynamics.`,
      actionableChecklist: [
        `Inspect the property in person before transferring any rental deposit`,
        `Ensure the rental contract is formally registered with local authorities so it can serve as official proof of address for residency`,
        `Verify high-speed internet reliability and determine whether heating/cooling utilities are billed separately`,
        `Renting for your first full year enables you to experience all four seasons before buying`
      ],
      keyAgenciesOrForms: ['Municipal Registry Office', 'Local Real Estate Association'],
      estimatedResolutionTime: '2 to 4 weeks for rental search'
    }
  ];
}
