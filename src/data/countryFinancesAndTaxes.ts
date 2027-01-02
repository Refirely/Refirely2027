import ch from '../data/switzerland.json'
import meResearch from './meExplore.json'
import fiveEditions from '../data/fiveEditions.json'
import { Country } from '../types';

export interface BankInstitutionProfile {
  name: string;
  category: 'Nationalized / State-Backed' | 'Top Private Commercial' | 'International / Expat Tier' | 'Digital & Multi-Currency';
  expatOnboardingEase: 'Check eligibility' | 'Easy (Passport / Non-Resident OK)' | 'Moderate (Local Tax ID + Lease)' | 'Strict (Physical Residency Card Required)';
  englishSupport: 'Ask about app, telephone and branch support separately.' | 'Full English App & Branches' | 'English in Expat Hubs / Partial App' | 'Local Language Primary (Bring Translator)';
  multiCurrencyAccounts: string;
  atmAndWireHighlights: string;
  bestForRetirees: string;
}

export interface RemittanceChannelBenchmark {
  channelName: string;
  providerExamples: string;
  transferFeeStructure: string;
  fxSpreadPercent: string;
  typicalCostOn3000USD: string;
  settlementSpeed: string;
  idealUseCase: string;
  proTip: string;
}

export interface ExpatTaxCategoryRule {
  category: string;
  applicableRateOrVerdict: string;
  severity: '0% Tax / Exempt' | 'Favorable / Treaty Protected' | 'Moderate / Remittance Rule' | 'Progressive Worldwide Tax';
  detailedExplanation: string;
}

export interface SavingStrategyTip {
  title: string;
  type: 'Remittance & FX Fee Saver' | 'Legal Expat Tax Optimization';
  estimatedAnnualSavingsUSD: string;
  description: string;
  actionStep: string;
}

export interface CountryFinanceAndTaxProfile {
  countryId: string;
  countryName: string;
  taxRegimeClassification:
    | "Income by source and tax residence"
    | 'Territorial / Foreign-Source Tax Regime (Conditional)'
    | 'No Personal Income Tax (Other Taxes May Apply)'
    | 'Remittance-Basis Tax System'
    | 'Worldwide Tax with Special Expat / Pension Regime'
    | 'Standard Worldwide Tax with Double Tax Treaties';
  headlineSummary: string;
  inboundRemittanceTaxedVerdict: string;
  inboundRemittanceExplanation: string;
  localTaxIdName: string;
  depositInsuranceLimit: string;
  centralBankReportingThreshold: string;
  averageMonthlyFxCostOn3000USD: number; // baseline traditional bank cost vs fintech
  fintechCostOn3000USD: number;
  banks: BankInstitutionProfile[];
  accountOpeningChecklist: string[];
  remittanceChannels: RemittanceChannelBenchmark[];
  taxRulesMatrix: ExpatTaxCategoryRule[];
  savingStrategies: SavingStrategyTip[];
}

// Lookup of real nationalized/state and top private banks by country ID
const COUNTRY_BANKS_DATABASE: Record<
  string,
  {
    taxIdName: string;
    depositProtection: string;
    centralBankThreshold: string;
    stateBank: { name: string; highlights: string };
    privateBank1: { name: string; highlights: string };
    privateBank2: { name: string; highlights: string };
  }
> = {
  portugal: {
    taxIdName: 'NIF (Número de Identificação Fiscal)',
    depositProtection: 'Generally €100,000 per depositor per participating institution for eligible deposits. Check the applicable guarantee scheme.',
    centralBankThreshold: 'Confirm source-of-funds and reporting requirements with your bank before sending a transfer. No single threshold is assumed.',
    stateBank: {
      name: 'Caixa Geral de Depósitos (CGD)',
      highlights: 'State-owned bank. Compare current branch access, fees, identification and Multibanco services.',
    },
    privateBank1: {
      name: 'Millennium BCP & ActivoBank',
      highlights: 'Top private commercial bank (Millennium) and its zero-monthly-fee digital subsidiary (ActivoBank) favored by D7/D8 visa applicants.',
    },
    privateBank2: {
      name: 'Novo Banco & Banco BPI',
      highlights: 'Dedicated English-speaking expat relationship managers in Cascais, Lisbon, Porto, and the Algarve with D7 visa deposit certificates.',
    },
  },
  spain: {
    taxIdName: 'NIE (Número de Identidad de Extranjero)',
    depositProtection: 'Generally EUR 100,000 per depositor per covered institution. Confirm the applicable scheme.',
    centralBankThreshold: 'Cash and specified payment instruments entering or leaving Spain from EUR 10,000 require declaration. Bank transfers follow different checks.',
    stateBank: {
      name: 'CaixaBank',
      highlights: 'Ask about branch language, eligibility and account fees.',
    },
    privateBank1: {
      name: 'Banco Sabadell & Banco Santander',
      highlights: 'Request written non-resident document requirements before visiting a branch.',
    },
    privateBank2: {
      name: 'BBVA Spain & Bankinter',
      highlights: 'Award-winning mobile banking apps, multi-currency accounts, and seamless direct debit setup for Spanish utilities and SUMA property tax.',
    },
  },
  thailand: {
    taxIdName: 'Thai TIN (Taxpayer Identification Number — Revenue Department)',
    depositProtection: "Eligible baht deposits are protected up to THB 1 million per depositor per covered institution. Check membership with the DPA.",
    centralBankThreshold: "For property transfers, agree the purpose code and documentary evidence with your bank and land office before sending funds.",
    stateBank: {
      name: 'Krungthai Bank (KTB) & Government Savings Bank (GSB)',
      highlights: 'Banking options with nationwide branches, PaoTang wallet integration, and reliable 800,000 THB retirement visa seasoning letters.',
    },
    privateBank1: {
      name: 'Bangkok Bank',
      highlights: 'Historically the #1 expat-friendly private bank in Thailand for Non-Immigrant O/OA retirees; issues same-day immigration balance certificates.',
    },
    privateBank2: {
      name: 'Kasikornbank (KBank) & Siam Commercial Bank (SCB)',
      highlights: 'Best-in-class English mobile banking (K PLUS app) and instant PromptPay QR code payments accepted by every street vendor and hospital.',
    },
  },
  'costa-rica': {
    taxIdName: 'DIMEX (Residency ID) or NITE (Non-Resident Tax Number)',
    depositProtection: '100% unlimited sovereign state guarantee on deposits at State Banks (Banco Nacional & BCR); up to 6M CRC at private banks',
    centralBankThreshold: '$10,000+ USD monthly incoming transfers require SUGEF Origin of Funds documentation (pension letter or CPA certification)',
    stateBank: {
      name: 'Banco Nacional de Costa Rica (BNCR) & Banco de Costa Rica (BCR)',
      highlights: '100% state-owned banks enjoying an explicit constitutional 100% government deposit guarantee and SINPE Móvil instant transfer rails.',
    },
    privateBank1: {
      name: 'BAC Credomatic',
      highlights: 'Central America’s leading private bank; best English online platform, rapid USD/CRC dual-currency accounts, and regional credit cards.',
    },
    privateBank2: {
      name: 'Scotiabank Costa Rica & Davivienda',
      highlights: 'International private banking standards, escrow/fiduciary services for property purchases, and bilingual expat desks in Escazú and Guanacaste.',
    },
  },
  panama: {
    taxIdName: 'RUC / E-Tax 2.0 ID or E-Cédula (Carnet de Residente)',
    depositProtection: 'No federal FDIC equivalent (Panama uses strict Superintendencia de Bancos liquidity reserves; stick to Tier-1 systemic banks)',
    centralBankThreshold: '$10,000+ USD cash/wire declarations under UAF anti-money-laundering rules; bring apostilled bank reference letters',
    stateBank: {
      name: 'Banco Nacional de Panamá (BNP) & Caja de Ahorros',
      highlights: 'Panama’s official state banks where Friendly Nations and Pensionado visa guarantee checks and government treasury deposits are held.',
    },
    privateBank1: {
      name: 'Banco General',
      highlights: 'Panama’s #1 private bank and operator of Yappy (used by 95% of businesses and clinics in Panama for instant USD transfers).',
    },
    privateBank2: {
      name: 'Banistmo & Scotiabank Panama',
      highlights: 'Strong international wire connectivity in US Dollars, English relationship managers in Panama City, Boquete, and Coronado.',
    },
  },
  mexico: {
    taxIdName: 'RFC (Registro Federal de Contribuyentes) & CURP',
    depositProtection: '400,000 UDIs (~$185,000 USD) per depositor via IPAB (Instituto para la Protección al Ahorro Bancario)',
    centralBankThreshold: '$10,000+ USD or 15,000 MXN cash deposits trigger SAT reporting; electronic SPEI transfers via Wise/OFX are seamless',
    stateBank: {
      name: 'Banco del Bienestar & Banobras (State Development)',
      highlights: 'Nationalized state network alongside Banxico’s instant 24/7 SPEI interbank rail used by every bank in Mexico.',
    },
    privateBank1: {
      name: 'BBVA México & Banorte',
      highlights: 'Mexico’s largest commercial banks with the widest ATM networks and English-friendly branches in Ajijic, San Miguel de Allende, and Mérida.',
    },
    privateBank2: {
      name: 'Intercam Banco & Scotiabank México',
      highlights: 'Intercam specializes specifically in US/Canadian expats—allowing accounts with just a passport or Temporary Resident card and offering dual USD/MXN brokerage links.',
    },
  },
  malaysia: {
    taxIdName: 'TIN (Nombor Pengenalan Cukai — LHDN)',
    depositProtection: "PIDM protects eligible deposits up to MYR 250,000 per depositor per member bank. Confirm the treatment of each deposit.",
    centralBankThreshold: "Obtain the receiving bank’s reporting checklist before sending money. Property and investment transfers can have additional registration rules.",
    stateBank: {
      name: 'Maybank (Permodalan Nasional State-Linked) & BSN',
      highlights: 'Check branch requirements for foreign residents and source-of-funds records.',
    },
    privateBank1: {
      name: 'CIMB Bank & Public Bank',
      highlights: 'Compare account charges and transfer limits with the receiving branch.',
    },
    privateBank2: {
      name: 'HSBC Malaysia & Standard Chartered Malaysia',
      highlights: 'Check foreign exchange spreads, card access and support when overseas.',
    },
  },
  greece: {
    taxIdName: 'AFM (Arithmos Forologikou Mitroou — Greek Tax Number)',
    depositProtection: "Check TEKE membership and coverage for your accounts. Standard eligible deposits generally have a EUR 100,000 limit per depositor per bank.",
    centralBankThreshold: "Obtain the receiving bank’s reporting checklist before sending money. Property and investment transfers can have additional registration rules.",
    stateBank: {
      name: 'National Bank of Greece (NBG — Ethniki Trapeza)',
      highlights: 'Check branch requirements for foreign residents and source-of-funds records.',
    },
    privateBank1: {
      name: 'Eurobank & Alpha Bank',
      highlights: 'Compare account charges and transfer limits with the receiving branch.',
    },
    privateBank2: {
      name: 'Piraeus Bank',
      highlights: 'Check foreign exchange spreads, card access and support when overseas.',
    },
  },
  italy: {
    taxIdName: 'Codice Fiscale (Italian Tax Identification Code)',
    depositProtection: '€100,000 per depositor via FITD (Fondo Interbancario di Tutela dei Depositi - EU Directive)',
    centralBankThreshold: '€5,000 cash limit; €15,000+ foreign transfers monitored under Agenzia delle Entrate "Quadro RW" foreign asset reporting',
    stateBank: {
      name: 'Poste Italiane (BancoPosta) & Monte dei Paschi di Siena',
      highlights: 'State-backed BancoPosta operates in every single Italian hill village, while MPS is the world’s oldest surviving bank (founded 1472).',
    },
    privateBank1: {
      name: 'Intesa Sanpaolo & FinecoBank',
      highlights: 'Italy’s #1 banking group (Intesa) and Europe’s top multi-currency digital private bank (Fineco—holds EUR, USD, GBP, CHF in one account!).',
    },
    privateBank2: {
      name: 'UniCredit Italy',
      highlights: 'Pan-European commercial giant with English mobile banking and Non-Resident ("Conto Non Residenti") accounts for property buyers.',
    },
  },
  france: {
    taxIdName: 'Numéro Fiscal (SPI — Direction Générale des Finances Publiques)',
    depositProtection: '€100,000 per depositor via FGDR (Fonds de Garantie des Dépôts et de Résolution - EU Directive)',
    centralBankThreshold: '€10,000+ cross-border wires reported to TRACFIN; all foreign bank accounts (including Wise/US accounts) must be declared annually on Form 3916',
    stateBank: {
      name: 'La Banque Postale',
      highlights: 'Publicly owned bank with a legal universal banking mandate and branches in every post office across rural France.',
    },
    privateBank1: {
      name: 'BNP Paribas & Société Générale (SG)',
      highlights: 'Global Tier-1 private banks with dedicated English-speaking International Desks and US Global Alliance free ATM agreements (Bank of America).',
    },
    privateBank2: {
      name: 'Crédit Agricole (Britline) & CCF',
      highlights: 'CA Britline provides a 100% English-speaking telephone and online banking service specifically built for UK, US, and Commonwealth retirees in France.',
    },
  },
  philippines: {
    taxIdName: 'BIR TIN (Bureau of Internal Revenue Taxpayer Identification Number)',
    depositProtection: '500,000 PHP (~$8,800 USD) per depositor via PDIC (Philippine Deposit Insurance Corporation)',
    centralBankThreshold: '500,000 PHP (~$8,800 USD) single transaction triggers AMLC reporting; SRRV visa deposits go exclusively to PRA-accredited banks',
    stateBank: {
      name: 'Land Bank of the Philippines (LandBank) & DBP',
      highlights: '100% government-owned banks accredited by the Philippine Retirement Authority (PRA) to hold mandatory $10,000–$20,000 SRRV visa deposits.',
    },
    privateBank1: {
      name: 'BDO Unibank & Bank of the Philippine Islands (BPI)',
      highlights: 'The Philippines’ two largest private banks—100% English apps, USD Dollar FCDU accounts, and branches inside every SM and Ayala mall.',
    },
    privateBank2: {
      name: 'Metrobank & RCBC',
      highlights: 'Strong international remittance clearing, InstaPay/PESONet integration, and dedicated Wealth/Expat relationship managers.',
    },
  },
  vietnam: {
    taxIdName: 'Mã Số Thuế (MST — Personal Tax Code)',
    depositProtection: '125,000,000 VND (~$5,000 USD) via Deposit Insurance of Vietnam (DIV)',
    centralBankThreshold: 'Strict State Bank of Vietnam capital controls: inbound funds are easy, but wiring money OUT of Vietnam requires proof of legal tax-paid income or inbound wire receipts',
    stateBank: {
      name: 'Vietcombank, BIDV & VietinBank (State "Big 4")',
      highlights: 'State-controlled commercial leaders; Vietcombank has the best foreign exchange spreads and English counter staff in Da Nang, HCMC, and Hanoi.',
    },
    privateBank1: {
      name: 'timo Digital Bank (by BVBank) & Techcombank',
      highlights: 'Timo is famous among expats in Vietnam for English café-style branches and free VietQR instant payments on a 3+ month visa.',
    },
    privateBank2: {
      name: 'HSBC Vietnam & Standard Chartered Vietnam',
      highlights: 'International Tier-1 banks with high security, English mobile apps, and multi-currency VND/USD accounts.',
    },
  },
  colombia: {
    taxIdName: 'NIT / RUT (Registro Único Tributario — DIAN)',
    depositProtection: "Verify institution, product and current limits with Fogafín before transferring funds.",
    centralBankThreshold: "Obtain the receiving bank’s reporting checklist before sending money. Property and investment transfers can have additional registration rules.",
    stateBank: {
      name: 'Banco Agrario de Colombia (100% State-Owned)',
      highlights: 'Check branch requirements for foreign residents and source-of-funds records.',
    },
    privateBank1: {
      name: 'Bancolombia',
      highlights: 'Compare account charges and transfer limits with the receiving branch.',
    },
    privateBank2: {
      name: 'Davivienda & Scotiabank Colpatria',
      highlights: 'Check foreign exchange spreads, card access and support when overseas.',
    },
  },
  ecuador: {
    taxIdName: 'RUC / Cédula de Identidad (USD Economy)',
    depositProtection: '$32,000 USD at Tier-1 private banks and major Cooperativas via COSEDE (Corporación del Seguro de Depósitos)',
    centralBankThreshold: '5% ISD (Impuesto a la Salida de Divisas) capital-exit tax applies when wiring money OUT of Ecuador above the annual exempt card threshold (~$5,109/yr)—never bring in more principal than you need locally!',
    stateBank: {
      name: 'Banco del Pacífico (State-Owned Commercial Bank)',
      highlights: 'Operates as a modern commercial bank owned by the Ecuadorian state; top mobile app and high COSEDE safety in Cuenca and Quito.',
    },
    privateBank1: {
      name: 'Banco Pichincha & Banco Guayaquil',
      highlights: 'Ecuador’s two largest private banks; US Dollar accounts, dense ATM networks, and direct Social Security direct-deposit support.',
    },
    privateBank2: {
      name: 'JEP Cooperativa & Produbanco',
      highlights: 'JEP (in Cuenca) is beloved by retirees for high USD Certificate of Deposit (CD) yields (7%–8.5% p.a. in US Dollars!), though retirees should diversify across banks.',
    },
  },
  indonesia: {
    taxIdName: 'NPWP (Nomor Pokok Wajib Pajak)',
    depositProtection: '2,000,000,000 IDR (~$128,000 USD) per depositor via LPS (Lembaga Penjamin Simpanan)',
    centralBankThreshold: '$10,000+ USD cross-border wires require a simple Bank Indonesia LLD purpose code; Second Home / Retirement KITAS requires a state-bank deposit',
    stateBank: {
      name: 'Bank Mandiri, BNI & BRI (BUMN State-Owned Himbara Banks)',
      highlights: 'Indonesia’s state-owned banking giants; mandatory for holding the $130,000 USD Second Home Visa deposit or Golden Visa funds.',
    },
    privateBank1: {
      name: 'BCA (Bank Central Asia)',
      highlights: 'Universally regarded as the gold standard for daily banking in Bali and Jakarta; every villa landlord, clinic, and café uses BCA & QRIS.',
    },
    privateBank2: {
      name: 'PermataBank & CIMB Niaga',
      highlights: 'Expat-friendly onboarding in Sanur, Canggu, and Ubud with multi-currency accounts (12+ currencies in one app) and English mobile banking.',
    },
  },
  japan: {
    taxIdName: 'My Number (Individual Number — 12-Digit Tax & Social Security ID)',
    depositProtection: '¥10,000,000 JPY (~$67,000 USD) per depositor via Deposit Insurance Corporation of Japan (DICJ)',
    centralBankThreshold: '¥1,000,000+ JPY (~$6,700 USD) international wires trigger Foreign Exchange and Foreign Trade Act (FEFTA) source/purpose verification and My Number registration',
    stateBank: {
      name: 'Japan Post Bank (Yucho Ginko — State-Linked)',
      highlights: 'Accessible to newly arrived residents (even within the first 6 months as a "Non-Resident" account before the 6-month Foreign Exchange Act waiting period expires!).',
    },
    privateBank1: {
      name: 'Sony Bank (English App) & Prestia SMBC Trust Bank',
      highlights: 'The two best full-English banks for expats in Japan—holding 11 currencies (USD/EUR/JPY) with ultra-low FX spreads and English customer service.',
    },
    privateBank2: {
      name: 'MUFG, SMBC & Mizuho (Megabanks)',
      highlights: 'Japan’s "Big Three" private megabanks for utility auto-debits, mortgages, and high-value real estate wire settlements.',
    },
  },
  'united-arab-emirates': {
    taxIdName: 'Emirates ID & UAE Tax Residency Certificate (TRC)',
    depositProtection: 'Implicit Central Bank of the UAE (CBUAE) systemic guarantee on sovereign-backed national banks',
    centralBankThreshold: 'AED 55,000+ (~$15,000 USD) wires require source-of-funds invoice/pension statement under CBUAE AML rules',
    stateBank: {
      name: 'Emirates NBD & First Abu Dhabi Bank (FAB)',
      highlights: 'Majority government-owned national champions of Dubai and Abu Dhabi; world-class English apps, multi-currency USD/AED accounts, and Golden Visa mortgages.',
    },
    privateBank1: {
      name: 'ADCB (Abu Dhabi Commercial Bank) & Mashreq Bank',
      highlights: 'Fast digital onboarding with an Emirates ID (or Non-Resident savings account with passport) and zero-fee international transfers.',
    },
    privateBank2: {
      name: 'HSBC Middle East & Wio Bank',
      highlights: 'Global multi-currency wealth management with AED pegged at a fixed 3.6725 to $1 USD.',
    },
  },
};

// Real-world Nationalized/State & Top Private Banks for countries worldwide
const NAMED_BANKS_BY_COUNTRY: Record<string, { state: string; private1: string; private2: string; taxId?: string }> = {
  cyprus: { state: 'Central Co-operative / Housing Finance Corp (HFC)', private1: 'Bank of Cyprus (BoC)', private2: 'Hellenic Bank & Eurobank Cyprus', taxId: 'TIC (Tax Identification Code)' },
  malta: { state: 'Bank of Valletta (BOV — State-Linked)', private1: 'HSBC Bank Malta', private2: 'APS Bank & BNF Bank', taxId: 'Malta Tax Number / e-ID Card' },
  belize: { state: 'National Bank of Belize (NBB — 100% State-Owned)', private1: 'Belize Bank & Heritage Bank', private2: 'Atlantic Bank & Caye International Bank', taxId: 'TIN & Social Security / QRP Card' },
  croatia: { state: 'HPB (Hrvatska poštanska banka — State-Owned)', private1: 'Zagrebačka banka (ZABA - UniCredit)', private2: 'Privredna banka Zagreb (PBZ - Intesa) & Erste', taxId: 'OIB (Osobni identifikacijski broj)' },
  uruguay: { state: 'BROU (Banco de la República Oriental del Uruguay — State Giant)', private1: 'Banco Itaú Uruguay & Santander Uruguay', private2: 'BBVA Uruguay & Scotiabank Uruguay', taxId: 'Cédula de Identidad / RUT' },
  'dominican-republic': { state: 'Banreservas (Banco de Reservas — 100% State-Owned)', private1: 'Banco Popular Dominicano', private2: 'Banco BHD & Scotiabank DR', taxId: 'Cédula de Identidad y Electoral / RNC' },
  slovenia: { state: 'NLB (Nova Ljubljanska Banka — Systemic National Champion)', private1: 'OTP Banka Slovenija (formerly NKBM / SKB)', private2: 'Banca Intesa Sanpaolo & UniCredit Slovenija', taxId: 'Davčna številka (Slovenian Tax Number)' },
  chile: { state: 'BancoEstado (100% State-Owned Commercial Bank)', private1: 'Banco de Chile & Banco Santander Chile', private2: 'Banco BCI & Itaú Chile', taxId: 'RUT (Rol Único Tributario)' },
  ireland: { state: 'AIB (Allied Irish Banks) & An Post Money (State-Backed)', private1: 'Bank of Ireland (BOI)', private2: 'PTSB (Permanent TSB) & Revolut Ireland IBAN', taxId: 'PPSN (Personal Public Service Number)' },
  turkey: { state: 'Ziraat Bankası, VakıfBank & Halkbank (State Giants)', private1: 'Garanti BBVA & İş Bankası (İşbank)', private2: 'Yapı Kredi, Akbank & QNB Finansbank', taxId: 'Vergi Kimlik Numarası (VKN) & YKN' },
  cambodia: { state: 'National Bank (Bakong QR Rail) & Foreign Trade Bank (FTB)', private1: 'ABA Bank (National Bank of Canada Subsidiary — #1 Expat App)', private2: 'ACLEDA Bank & Canadia Bank', taxId: 'Cambodia TIN / E-Class Visa' },
  argentina: { state: 'Banco de la Nación Argentina (BNA) & Banco Provincia', private1: 'Banco Galicia & Banco Santander Argentina', private2: 'BBVA Argentina & Brubank', taxId: 'CUIT / CUIL & CDI' },
  albania: { state: 'Posta Shqiptare Financial & Credins Bank (Systemic Domestic)', private1: 'Raiffeisen Bank Albania & BKT (Banka Kombëtare Tregtare)', private2: 'Intesa Sanpaolo Bank Albania & OTP Bank Albania', taxId: 'NID / Personal ID Number (Letërnjoftim)' },
  guatemala: { state: 'CHN (El Crédito Hipotecario Nacional — State Bank) & Banrural', private1: 'Banco Industrial (BI)', private2: 'BAC Credomatic Guatemala & Banco G&T Continental', taxId: 'NIT (Número de Identificación Tributaria)' },
  taiwan: { state: 'Bank of Taiwan (BOT), Mega Bank & First Commercial Bank', private1: 'CTBC Bank & Cathay United Bank', private2: 'E.SUN Bank, Taipei Fubon & HSBC Taiwan', taxId: 'ARC (Alien Resident Certificate) Unified ID No.' },
  montenegro: { state: 'Check the Central Bank register before selecting a bank', private1: 'CKB (Crnogorska Komercijalna Banka - OTP Group)', private2: 'NLB Banka Podgorica, Hipotekarna Banka & Erste', taxId: 'Confirm taxpayer identification requirements for your account' },
  bulgaria: { state: 'Bulgarian Development Bank & Bulgarian Posts Financial', private1: 'UniCredit Bulbank & DSK Bank (OTP Group)', private2: 'UBB (United Bulgarian Bank - KBC) & Eurobank (Postbank)', taxId: 'LNC (ЛНЧ — Foreigner Personal Number)' },
  hungary: { state: 'MBH Bank (State Stake) & Magyar Posta Financial', private1: 'OTP Bank (Hungary’s #1 Banking Group)', private2: 'K&H Bank (KBC), Erste Bank Hungary & UniCredit', taxId: 'Adóazonosító jel (Hungarian Tax ID)' },
  austria: { state: 'bank99 (Austrian Post Bank) & HYPO Landesbanken', private1: 'Erste Bank und Sparkassen (George English App)', private2: 'Raiffeisen Bank International & Bank Austria (UniCredit)', taxId: 'Steuernummer (Austrian Tax Number)' },
  switzerland: { state: 'Zürcher Kantonalbank (ZKB) & PostFinance (Swiss Post State Bank)', private1: 'UBS Switzerland', private2: 'Raiffeisen Switzerland & Julius Bär', taxId: 'AHV / AVS Social Security & Tax Number' },
  peru: { state: 'Banco de la Nación (State Bank)', private1: 'BCP (Banco de Crédito del Perú) & Interbank', private2: 'BBVA Perú & Scotiabank Perú', taxId: 'Carnet de Extranjería (CE) & RUC' },
  brazil: { state: 'Banco do Brasil (BB) & Caixa Econômica Federal (State Giants)', private1: 'Itaú Unibanco & Banco Bradesco', private2: 'Santander Brasil, BTG Pactual & Nubank', taxId: 'CPF (Cadastro de Pessoas Físicas)' },
  nicaragua: { state: 'BANPRO / Produzcamos State Development', private1: 'LAFISE Bancentro & BAC Credomatic Nicaragua', private2: 'BDF (Banco de Finanzas) & Avanz', taxId: 'Cédula de Residencia & RUC' },
  paraguay: { state: 'BNF (Banco Nacional de Fomento — 100% State-Owned)', private1: 'Banco Itaú Paraguay & Sudameris Bank', private2: 'Banco Continental & Ueno Bank', taxId: 'Cédula de Identidad Paraguaya & RUC' },
  honduras: { state: 'BANADESA (State Bank)', private1: 'Banco Atlántida & BAC Credomatic Honduras', private2: 'Banco Ficohsa & Banpaís', taxId: 'RTN (Registro Tributario Nacional)' },
  'sri-lanka': { state: 'Bank of Ceylon (BOC) & People’s Bank (100% State-Owned)', private1: 'Commercial Bank of Ceylon & Hatton National Bank (HNB)', private2: 'Sampath Bank, Nations Trust & HSBC Sri Lanka', taxId: 'TIN (Inland Revenue Department) & NRFC/PFCA Account' },
  'south-korea': { state: 'IBK (Industrial Bank of Korea) & NH NongHyup Bank', private1: 'HANA Bank (KEB Hana — #1 Expat Foreign Exchange Bank) & KB Kookmin', private2: 'Shinhan Bank & Woori Bank', taxId: 'ARC (Residence Card — Foreigner Registration Number)' },
  laos: { state: 'BCEL (Banque Pour Le Commerce Extérieur Lao — State Flagship)', private1: 'LDB (Lao Development Bank) & Phongsavanh Bank', private2: 'JDB (Joint Development Bank) & Maruhan Japan Bank', taxId: 'TIN & BCEL One Mobile Wallet' },
  mauritius: { state: 'MauBank & State Bank of Mauritius (SBM — State-Backed)', private1: 'MCB (Mauritius Commercial Bank — #1 Island Bank)', private2: 'Absa Bank Mauritius, AfrAsia Bank & HSBC Mauritius', taxId: 'TAN (Tax Account Number — MRA)' },
  'czech-republic': { state: 'Česká pošta / Poštovní spořitelna (ČSOB)', private1: 'Česká spořitelna (Erste) & ČSOB', private2: 'Komerční banka (Société Générale) & Raiffeisenbank CZ', taxId: 'Rodné číslo (Birth/Identification Number) & DIČ' },
  georgia: { state: 'Liberty Bank (National Pension Distributor)', private1: 'Bank of Georgia (BoG — SOLO VIP Expat Banking)', private2: 'TBC Bank & Credo Bank', taxId: 'Georgian Tax Payer ID (9-Digit Code)' },
  andorra: { state: 'Andorran Financial Authority (AFA Regulated Trio)', private1: 'Creand (Crèdit Andorrà)', private2: 'MoraBanc & Andbank', taxId: 'NIA (Número d’Identificació Administrativa)' },
  romania: { state: 'CEC Bank (100% State-Owned Savings Bank, Founded 1864)', private1: 'Banca Transilvania (BT) & BCR (Erste Group)', private2: 'BRD (Société Générale), ING Romania & Raiffeisen', taxId: 'CNP (Cod Numeric Personal) / NIF' },
  poland: { state: 'PKO Bank Polski & Bank Pekao (State-Controlled Giants)', private1: 'Santander Bank Polska & ING Bank Śląski', private2: 'mBank & Millennium Bank Poland', taxId: 'PESEL (Universal Electronic System ID) & NIP' },
  estonia: { state: 'Omniva Financial / Finantsinspektsioon', private1: 'LHV Pank (Estonia’s #1 Domestic Expat & e-Resident Bank)', private2: 'Swedbank Estonia & SEB Estonia', taxId: 'Isikukood (Estonian Personal Identification Code)' },
  australia: { state: 'Reserve Bank / Australia Post Bank@Post Network', private1: 'Commonwealth Bank (CommBank) & Westpac', private2: 'ANZ, NAB & Macquarie Bank', taxId: 'TFN (Tax File Number — ATO)' },
  'new-zealand': { state: 'Kiwibank (100% New Zealand State-Owned Bank)', private1: 'ANZ New Zealand & ASB Bank', private2: 'BNZ (Bank of New Zealand) & Westpac NZ', taxId: 'IRD Number (Inland Revenue Department)' },
  singapore: { state: 'POSB / DBS Bank (Temasek Sovereign-Linked Flagship)', private1: 'OCBC Bank & UOB (United Overseas Bank)', private2: 'HSBC Singapore, Standard Chartered & Citibank SG', taxId: 'FIN (Foreign Identification Number) / NRIC' },
  india: { state: 'State Bank of India (SBI), Bank of Baroda & Punjab National Bank', private1: 'HDFC Bank & ICICI Bank (Leading NRI / Expat Portals)', private2: 'Axis Bank, Kotak Mahindra & IDFC First Bank', taxId: 'PAN Card (Permanent Account Number) & NRE/NRO Account' },
  nepal: { state: 'Rastriya Banijya Bank (RBB) & Nepal Bank Limited (State-Owned)', private1: 'Nabil Bank & Standard Chartered Bank Nepal', private2: 'Himalayan Bank & Global IME Bank', taxId: 'PAN (Inland Revenue Department)' },
  morocco: { state: 'Al Barid Bank (Postal State Bank) & CIH Bank / CDG', private1: 'Attijariwafa Bank & Banque Populaire (BCP)', private2: 'Bank of Africa (BMCE) & Société Générale Maroc', taxId: 'CIN / Carte d’Immatriculation & Compte en Dirhams Convertibles' },
  'south-africa': { state: 'Postbank / Land Bank (State)', private1: 'First National Bank (FNB) & Standard Bank', private2: 'Nedbank, Absa & Capitec Bank', taxId: 'SARS Income Tax Reference Number' },
  'united-kingdom': { state: 'NS&I (National Savings & Investments — 100% HM Treasury) & NatWest', private1: 'HSBC UK & Barclays', private2: 'Lloyds Bank, Santander UK & Monzo/Starling', taxId: 'National Insurance (NI) Number & UTR' },
  germany: { state: 'Sparkasse (Municipal Public Savings Banks) & KfW/DKB', private1: 'Deutsche Bank & Commerzbank', private2: 'ING Germany & N26 (Full English Mobile App)', taxId: 'Steueridentifikationsnummer (Steuer-ID)' },
  netherlands: { state: 'ASN Bank / de Volksbank (100% State-Owned)', private1: 'ING Netherlands & ABN AMRO (Dedicated Expat Desk)', private2: 'Rabobank & bunq', taxId: 'BSN (Burgerservicenummer)' },
  canada: { state: 'ATB Financial (Crown Corp) & Bank of Canada', private1: 'RBC (Royal Bank of Canada) & TD Canada Trust', private2: 'Scotiabank, BMO & CIBC', taxId: 'SIN (Social Insurance Number)' },
  'united-states': { state: 'FDIC / TreasuryDirect & US Postal Banking', private1: 'JPMorgan Chase, Bank of America & Citibank', private2: 'Charles Schwab Bank & Fidelity Cash Management', taxId: 'SSN (Social Security Number) or ITIN' },
  qatar: { state: 'Qatar National Bank (QNB — 50% Qatar Investment Authority State Owned)', private1: 'Commercial Bank of Qatar (CBQ) & Doha Bank', private2: 'Qatar Islamic Bank (QIB) & HSBC Qatar', taxId: 'QID (Qatar Residency ID Card)' },
  'saudi-arabia': { state: 'SNB (Saudi National Bank — PIF Sovereign Majority)', private1: 'Al Rajhi Bank & Riyad Bank', private2: 'SAB (Saudi Awwal Bank - HSBC affiliate) & Banque Saudi Fransi', taxId: 'Iqama / Premium Residency ID Number' },
  china: { state: 'Bank of China (BOC) & ICBC (State "Big Four" Banks)', private1: 'China Merchants Bank (CMB — Best Retail App)', private2: 'HSBC China & Standard Chartered China', taxId: 'Foreign Passport + Alipay / WeChat Pay Binding' },
  egypt: { state: 'National Bank of Egypt (NBE) & Banque Misr (100% State-Owned)', private1: 'CIB (Commercial International Bank — #1 Private Bank)', private2: 'HSBC Egypt & QNB Alahli', taxId: 'Egyptian Residency Stamp / Property Contract' },
  botswana: { state: 'Botswana Savings Bank (BSB — 100% Government Owned)', private1: 'First National Bank Botswana (FNBB) & Absa Botswana', private2: 'Standard Chartered Botswana & Stanbic Bank', taxId: 'BURS TIN (Botswana Unified Revenue Service)' },
  rwanda: { state: 'Bank of Kigali (BK — State-Linked Flagship)', private1: 'I&M Bank Rwanda & Equity Bank Rwanda', private2: 'BPR Bank Rwanda (KCB Group) & Ecobank', taxId: 'RRA TIN & Irembo Foreign Resident ID' },
  ghana: { state: 'GCB Bank (Ghana Commercial Bank) & Consolidated Bank (CBG)', private1: 'Ecobank Ghana & Stanbic Bank Ghana', private2: 'Absa Bank Ghana, Fidelity Bank & Zenith Bank', taxId: 'Non-Citizen Ghana Card & GRA TIN' },
  senegal: { state: 'BNDE (Banque Nationale pour le Développement) & La Poste', private1: 'CBAO (Attijariwafa) & Société Générale Sénégal', private2: 'BICIS & Ecobank Sénégal', taxId: 'NINEA & Carte d’Identité d’Étranger' },
};

export function getCountryFinanceAndTaxProfile(country:Country):CountryFinanceAndTaxProfile {
 const value=baseFinance(country)
 if(country.id!=='switzerland')return value
 const fact=(n:number)=>ch.cards.find(c=>c.key==='CH-04-0'+n)!.text
 value.depositInsuranceLimit='CHF 100,000 per eligible client per bank'
 value.centralBankReportingThreshold='Source-of-funds checks may apply at any value.'
 value.accountOpeningChecklist=['Ask about eligibility by residence and tax jurisdiction.','Bring accepted identification and address evidence.','Confirm pension and source-of-funds documentation.','Check payment currency, fees and authentication.','Confirm reporting duties with your tax authority.']
 value.banks.forEach(b=>Object.assign(b,{englishSupport:'Confirm with the branch',bestForRetirees:'Confirm account eligibility, charges and statement requirements for your residence route.'}))
 value.remittanceChannels.forEach(c=>Object.assign(c,{idealUseCase:'Compare net CHF delivered, account limits, identity checks, timing and intermediary charges before transferring.'}))
 value.taxRulesMatrix.forEach((r,i)=>Object.assign(r,{severity:'Check individually',applicableRateOrVerdict:['Trace existing savings','Domicile and stay','Check pension treaty','Check public-service provisions','Review worldwide income','Check assets and debts'][i]||'Check canton',detailedExplanation:[ 'Document the pre-move balance and distinguish it from subsequent interest or earnings.',fact(1),'Compare the same payment as a recurring pension and as a single lump sum. Ask which date establishes liability, whether withholding is final, and what proof is required for treaty relief. Keep separate records for payments earned before arrival but received afterwards.','Check public pensions separately from private pension income. Nationality exceptions may matter.','Identify the income source, timing and withholding before claiming relief.', 'Check cantonal and municipal wealth taxes, asset valuation and debts.'][i]||r.detailedExplanation}))
 value.savingStrategies.forEach((s,i)=>Object.assign(s,{estimatedAnnualSavingsUSD:'Compare actual fees',description:['Ask for quotes for the same amount and settlement date.','Compare local billing with the offered currency conversion.','Keep savings and earnings records separate to document the source.','Batching reduces some fixed charges but adds currency risk.'][i]||s.description,actionStep:[
 'For example, on a monthly US$3,500 transfer a difference of one percentage point is US$35 per transfer or US$420 over twelve payments, before flat charges. Obtain simultaneous quotes. If the cheaper transfer arrives later, check the rent due date and maintain a buffer in the receiving account. Save the quote and compare it with the actual CHF credit on your statement.',
 'At an ATM compare the offered conversion with the fee schedule for a withdrawal billed in francs. Include both the operator charge and your own bank’s withdrawal fee. A fixed charge on several small withdrawals may outweigh an apparently favourable exchange rate. Keep receipts and verify the posted amount before relying on the card for recurring spending.',
 'For each account save an opening balance, pension letters and evidence for unusual receipts such as a sale or inheritance. Match each credit to its supporting record. If a statement spans the moving date, mark payments received before and after arrival. Keeping principal and earnings in separate accounts may simplify the records but creates no automatic exemption.',
 'Compare twelve monthly transfers with four quarterly payments using the same total annual principal. Deduct fixed fees for each transfer and test a less favourable rate before deciding. A limit order may never execute. Keep enough local cash for the next rent, health premium and any planned treatment even if the transfer takes longer than expected.'
 , 'Check bank eligibility after moving, retain digital statements and arrange a backup authentication method before changing phone numbers.', 'Request written payment instructions from the conveyancer and verify any change of account independently before sending funds.' ][i]||s.actionStep}))
 return value
}
function baseFinance(country: Country): CountryFinanceAndTaxProfile {
  const id = country.id;
  const taxText = country.visa.taxStatus.toLowerCase();
  const isZeroTax =
    taxText.includes('0% personal income tax') ||
    taxText.includes('no personal income tax') ||
    ['united-arab-emirates', 'qatar', 'saudi-arabia', 'kuwait', 'bahrain', 'bahamas', 'cayman-islands', 'bermuda', 'monaco', 'vanuatu', 'turks-and-caicos', 'st-kitts-and-nevis', 'antigua-and-barbuda', 'anguilla', 'british-virgin-islands', 'st-barts', 'brunei'].includes(id);

  const isTerritorial =
    !isZeroTax &&
    (taxText.includes('territorial') ||
      taxText.includes('0% tax on foreign') ||
      taxText.includes('exempt from') ||
      taxText.includes('not taxed') ||
      taxText.includes('untaxed') ||
      ['panama', 'costa-rica', 'malaysia', 'nicaragua', 'paraguay', 'guatemala', 'belize', 'dominican-republic', 'uruguay', 'georgia', 'hong-kong', 'macau', 'singapore', 'seychelles', 'botswana', 'namibia', 'philippines', 'bolivia'].includes(id));

  const isRemittanceBasis =
    !isZeroTax &&
    !isTerritorial &&
    (id === 'thailand' || id === 'malta' || id === 'ireland' || id === 'cyprus' || id === 'mauritius');

  const isSpecialRegime =
    !isZeroTax &&
    !isTerritorial &&
    !isRemittanceBasis &&
    (id === 'greece' || id === 'italy' || id === 'albania' || id === 'indonesia' || id === 'puerto-rico' || id === 'senegal');

  const taxRegimeClassification: CountryFinanceAndTaxProfile['taxRegimeClassification'] = isZeroTax
    ? 'No Personal Income Tax (Other Taxes May Apply)'
    : isTerritorial
    ? 'Territorial / Foreign-Source Tax Regime (Conditional)'
    : isRemittanceBasis
    ? 'Remittance-Basis Tax System'
    : isSpecialRegime
    ? 'Worldwide Tax with Special Expat / Pension Regime'
    : 'Standard Worldwide Tax with Double Tax Treaties';

  const customBankEntry = COUNTRY_BANKS_DATABASE[id];
  const namedBankFallback = NAMED_BANKS_BY_COUNTRY[id];

  const localTaxIdName =
    customBankEntry?.taxIdName ||
    namedBankFallback?.taxId ||
    (country.region === 'Europe'
      ? `National Tax Identification Number (TIN / NIF) in ${country.name}`
      : country.region === 'Americas'
      ? `National Tax & Residency ID (RUC / NIT / Cédula) in ${country.name}`
      : `Expat Taxpayer Identification Number (TIN) & Residency Card in ${country.name}`);

  const depositInsuranceLimit = country.id==='montenegro'?meResearch.deposit:
    customBankEntry?.depositProtection ||
    (country.currency.includes('EUR')
      ? '€100,000 per depositor per bank under European Deposit Guarantee Scheme standards'
      : country.currency.includes('USD')
      ? 'Up to $250,000 FDIC (in US territories) or statutory central bank liquidity reserve requirements'
      : `Protected up to statutory national deposit insurance limits regulated by the Central Bank of ${country.name}`);

  const centralBankReportingThreshold = ['austria','montenegro'].includes(country.id)?'Banks may ask for evidence at any amount. Keep pension statements, brokerage records or sale contracts. Ask the receiving bank about checks before sending funds.':
    customBankEntry?.centralBankThreshold ||
    `Inbound international wires exceeding $10,000 USD (or €10,000 EUR) require standard AML source-of-funds documentation (pension award letter, brokerage statement, or property sale contract).`;

  const banks: BankInstitutionProfile[] = customBankEntry
    ? [
        {
          name: customBankEntry.stateBank.name,
          category: 'Nationalized / State-Backed',
          expatOnboardingEase: 'Moderate (Local Tax ID + Lease)',
          englishSupport: country.lifestyle.englishProficiency === 'Very High' || country.lifestyle.englishProficiency === 'High' ? 'Full English App & Branches' : 'English in Expat Hubs / Partial App',
          multiCurrencyAccounts: `${country.currencySymbol} Local Currency + USD / EUR Foreign Currency Deposit Accounts`,
          atmAndWireHighlights: customBankEntry.stateBank.highlights,
          bestForRetirees: 'Best for maximum sovereign safety, holding mandatory visa deposit buffers, and paying municipal utilities/taxes.',
        },
        {
          name: customBankEntry.privateBank1.name,
          category: 'Top Private Commercial',
          expatOnboardingEase: 'Easy (Passport / Non-Resident OK)',
          englishSupport: 'Full English App & Branches',
          multiCurrencyAccounts: `Full multi-currency ${country.currencySymbol} / USD / EUR checking & savings`,
          atmAndWireHighlights: customBankEntry.privateBank1.highlights,
          bestForRetirees: 'Best everyday checking account for rent, debit cards, hospital direct-billing, and fast immigration balance letters.',
        },
        {
          name: customBankEntry.privateBank2.name,
          category: 'International / Expat Tier',
          expatOnboardingEase: 'Moderate (Local Tax ID + Lease)',
          englishSupport: 'Full English App & Branches',
          multiCurrencyAccounts: 'Multi-currency wealth & Premier global transfer accounts',
          atmAndWireHighlights: customBankEntry.privateBank2.highlights,
          bestForRetirees: 'Ideal for high-value real estate escrow transfers, wealth management, and English-speaking relationship managers.',
        },
        {
          name: 'Wise, Revolut & Charles Schwab International',
          category: 'Digital & Multi-Currency',
          expatOnboardingEase: 'Easy (Passport / Non-Resident OK)',
          englishSupport: 'Full English App & Branches',
          multiCurrencyAccounts: '40+ Currencies (USD, EUR, GBP, CAD, AUD + Local Routing)',
          atmAndWireHighlights: `Zero-markup mid-market exchange rates (0.35%–0.65% total fee) and 100% worldwide ATM fee rebates via Schwab Investor Checking.`,
          bestForRetirees: `Essential bridge for converting USD/EUR/GBP pensions into ${country.currency} without losing 3%–5% to traditional bank FX spreads.`,
        },
      ]
    : [
        {
          name: namedBankFallback?.state || `National / State Savings Bank of ${country.name}`,
          category: 'Nationalized / State-Backed',
          expatOnboardingEase: 'Moderate (Local Tax ID + Lease)',
          englishSupport:
            country.lifestyle.englishProficiency === 'Very High' || country.lifestyle.englishProficiency === 'High'
              ? 'Full English App & Branches'
              : 'English in Expat Hubs / Partial App',
          multiCurrencyAccounts: `${country.currency} primary account + USD/EUR foreign currency accounts`,
          atmAndWireHighlights: ['austria','montenegro'].includes(country.id)?'Check account eligibility, incoming wire costs, cash withdrawal charges and transfer limits in the current tariff.':`Sovereign state-backed retail bank in ${country.capital} and regional hubs (${country.topCities[0]?.name || country.capital}); accepted for all official government visa deposits and municipal utility auto-pay.`,
          bestForRetirees: ['austria','montenegro'].includes(country.id)?'Verify deposit protection, pension transfer support and any statement required by the residence authority.':`Best for state-guaranteed deposit safety and official ${country.visa.retirementVisaName} compliance letters.`,
        },
        {
          name: namedBankFallback?.private1 || `Leading Commercial & Expat Bank (${country.capital} Tier-1)`,
          category: 'Top Private Commercial',
          expatOnboardingEase: 'Easy (Passport / Non-Resident OK)',
          englishSupport: 'Full English App & Branches',
          multiCurrencyAccounts: `Dual ${country.currencySymbol} & USD/EUR accounts with Visa/Mastercard debit`,
          atmAndWireHighlights: `Largest private ATM and branch footprint across ${country.topCities.map(c => c.name.split(' ')[0]).join(', ')}; supports instant mobile QR/interbank transfers and international SWIFT incoming wires.`,
          bestForRetirees: 'Best for everyday grocery/dining debit cards, paying local rent, and English mobile banking.',
        },
        {
          name: namedBankFallback?.private2 || 'Regional International Bank (HSBC / Scotiabank / Standard Chartered / Citi Network)',
          category: 'International / Expat Tier',
          expatOnboardingEase: 'Moderate (Local Tax ID + Lease)',
          englishSupport: 'Full English App & Branches',
          multiCurrencyAccounts: 'Premier Global USD / EUR / GBP / Local Currency Accounts',
          atmAndWireHighlights: `Dedicated International & Premier Expat Desks in ${country.capital} offering cross-border account linking and escrow wires for real estate purchases.`,
          bestForRetirees: 'Best for transferring $50,000–$300,000+ property or Golden/Investor visa funds cleanly.',
        },
        {
          name: 'Wise, Revolut & Charles Schwab / Fidelity Cash Management',
          category: 'Digital & Multi-Currency',
          expatOnboardingEase: 'Easy (Passport / Non-Resident OK)',
          englishSupport: 'Full English App & Branches',
          multiCurrencyAccounts: 'Hold & convert 40+ currencies at real mid-market interbank rates',
          atmAndWireHighlights: `Bypass $45 SWIFT fees and 3.5% bank FX markups; withdraw ${country.currency} at any local ATM in ${country.name} with 100% ATM fee reimbursement.`,
          bestForRetirees: 'Must-have setup to open BEFORE leaving your home country so your foreign pension lands fee-free.',
        },
      ];

  const inboundRemittanceTaxedVerdict = isZeroTax
    ? `No personal income tax reported; check corporate, property, and indirect tax rules with the official tax authority.`
    : isTerritorial
    ? `Foreign-source income treatment is conditional — verify exemptions with the official tax authority.`
    : isRemittanceBasis
    ? `Remittance-basis rules apply — foreign income remitted while tax resident may be taxable unless exempt by law or treaty.`
    : `Principal transfers differ from taxable income; worldwide tax residency rules may apply after meeting the statutory day count.`;

  const inboundRemittanceExplanation = ['austria','montenegro'].includes(country.id)?'Trace the payment back to the event that created it. A transfer from your own account can combine old savings and new earnings. Reconcile those components to bank and payer statements before filing.':isZeroTax
    ? `${country.name} does not generally levy personal income tax on individuals, though other taxes (such as corporate, customs, or indirect taxes) may apply. Check with the official tax authority before transferring funds. This is general information, not tax advice.`
    : isTerritorial
    ? `${country.name} applies territorial or conditional foreign-source income rules (${country.visa.taxStatus}). Specific exemptions, filing requirements, and expiry dates vary by visa class and tax residency status—confirm with the official tax authority. This is general information, not tax advice.`
    : isRemittanceBasis
    ? `Under ${country.name}’s remittance-basis rules, tax liability depends on your tax residency day-count (typically 180–183+ days, check local law), the year the income was earned, and applicable exemptions or Double Taxation Treaties. ${country.visa.taxStatus} This is general information, not tax advice.`
    : `Tax residency and treatment of pensions, dividends, and transfers into ${country.name} depend on statutory day counts, residency status, and applicable Double Taxation Treaties (DTT). ${country.visa.taxStatus} This is general information, not tax advice.`;

  const remittanceChannels: RemittanceChannelBenchmark[] = [
    {
      channelName: '1. Multi-Currency Fintech Rails (Recommended for Monthly Living)',
      providerExamples: 'Wise (formerly TransferWise), Revolut, OFX',
      transferFeeStructure: '$0 – $12 flat fee',
      fxSpreadPercent: '0.35% – 0.65% over mid-market rate',
      typicalCostOn3000USD: '$14 – $21 total',
      settlementSpeed: 'Instant to 24 hours (via local ACH / SEPA / PromptPay / SPEI rails)',
      idealUseCase: `Monthly $2,000–$6,000 transfers for rent, utilities, and living expenses in ${country.name}.`,
      proTip: `Set up an automatic "Rate Alert" or scheduled conversion on Wise/OFX when the USD or EUR spikes against ${country.currency} to lock in 6 months of living expenses at peak purchasing power.`,
    },
    {
      channelName: '2. Fee-Reimbursed Expat Debit & ATM Cards',
      providerExamples: 'Charles Schwab Investor Checking, Fidelity Cash Management, Wise Visa Card',
      transferFeeStructure: '$0 foreign transaction fee + 100% ATM surcharge refund',
      fxSpreadPercent: '0.20% – 0.40% (Visa/Mastercard wholesale rate)',
      typicalCostOn3000USD: '$6 – $12 total',
      settlementSpeed: 'Instant cash at any local bank ATM',
      idealUseCase: `Withdrawing local cash for markets, restaurants, and daily life in ${country.topCities[0]?.name || country.capital}.`,
      proTip: `ALWAYS press "Decline Conversion" or "Charge in Local Currency (${country.currencySymbol})" on the ATM screen! Accepting the ATM’s "Dynamic Currency Conversion (DCC)" adds a hidden 6%–10% markup.`,
    },
    {
      channelName: '3. Specialized FX Brokers & Interactive Brokers (Large Property Wires)',
      providerExamples: 'Interactive Brokers (IBKR), OFX Private Client, TorFX, Moneycorp',
      transferFeeStructure: '$0 – $15 wire fee',
      fxSpreadPercent: '0.02% (IBKR) – 0.40% (FX Broker)',
      typicalCostOn3000USD: '$2 – $15 (Saves $3,500+ on a $150k property buy!)',
      settlementSpeed: '1 to 2 business days',
      idealUseCase: ['austria','montenegro'].includes(country.id)?'For property transfers, verify beneficiary details independently and compare the euros delivered after fees. Do not infer a mandatory visa deposit.':country.id==='portugal'?'For larger transfers, compare the final euros delivered and retain bank records.':`Transferring $25,000 to $500,000+ for purchasing real estate or funding a mandatory ${country.visa.retirementVisaName} bank deposit.`,
      proTip: `Use a Forward Contract with OFX or Moneycorp when buying property in ${country.name} to lock in your exact exchange rate up to 12 months before closing day.`,
    },
    {
      channelName: '4. Traditional Retail Bank SWIFT Wire (Avoid for Routine Transfers)',
      providerExamples: 'Chase, Bank of America, Wells Fargo, Barclays, Big-4 Retail Banks',
      transferFeeStructure: '$35 – $50 outgoing + $15 – $30 intermediary/receiving fee',
      fxSpreadPercent: '2.80% – 4.50% hidden retail FX spread',
      typicalCostOn3000USD: '$135 – $185 lost per $3,000 transfer!',
      settlementSpeed: '2 to 5 business days',
      idealUseCase: `Only use when a consulate or central bank explicitly requires a direct bank-to-bank SWIFT MT103 message in your own name for visa/property registration.`,
      proTip: `If you must send a traditional SWIFT wire for a visa deposit, send it in US Dollars or Euros to a local multi-currency account (select "OUR" fee code) and convert locally rather than letting your home bank convert the currency.`,
    },
  ];

  const taxRulesMatrix: ExpatTaxCategoryRule[] = [
    {
      category: 'Inbound Bank Remittances & Pre-Move Savings',
      applicableRateOrVerdict: '0% Tax on Principal Transfers',
      severity: '0% Tax / Exempt',
      detailedExplanation: `Wiring already-taxed savings or capital accumulated prior to moving to ${country.name} is not taxed as income. Keep pre-move savings in a segregated "Clean Capital" brokerage/bank account so principal is never commingled with post-move investment gains.`,
    },
    {
      category: 'Tax Residency Trigger (Statutory Day Count)',
      applicableRateOrVerdict: isZeroTax
        ? 'No personal income tax reported — verify statutory residency rules'
        : 'Confirm statutory day-count threshold with official tax authority',
      severity: isZeroTax ? 'Favorable / Treaty Protected' : 'Moderate / Remittance Rule',
      detailedExplanation: ['austria','montenegro'].includes(country.id)?'If two countries regard you as resident, review the relevant treaty and obtain residence certificates for the same tax year. Record tax withheld by each payer and check the relief procedure before assuming a credit.':`Tax residency depends on local law (commonly 180, 182, or 183 days depending on jurisdiction, plus ties such as habitual abode). ${country.visa.taxStatus} This is general information, not tax advice.`,
    },
    {
      category: 'Foreign Private Pensions, 401(k) & IRA Withdrawals',
      applicableRateOrVerdict: isZeroTax
        ? 'Check home-country obligations; verify local rules in ' + country.name
        : isSpecialRegime
        ? 'Potential special expat regime or treaty rate (verify eligibility)'
        : 'Subject to domestic rules and Double Taxation Treaties (DTT)',
      severity: isZeroTax || isTerritorial ? 'Favorable / Treaty Protected' : 'Moderate / Remittance Rule',
      detailedExplanation: `Local tax treatment of pensions and retirement distributions depends on your residency status, visa terms, source country, and bilateral tax treaties. Note: U.S. persons remain subject to U.S. federal tax rules on worldwide income. This is general information, not tax advice.`,
    },
    {
      category: 'Government Service Pensions & Social Security',
      applicableRateOrVerdict: isZeroTax
        ? 'Verify local and paying-country rules'
        : 'Often governed by treaty Article 19 (check specific DTT)',
      severity: 'Favorable / Treaty Protected',
      detailedExplanation: `Civil service, military, and government pensions are often covered by specific bilateral treaty clauses. Confirm your exact treaty provisions with a qualified cross-border advisor. This is general information, not tax advice.`,
    },
    {
      category: 'Foreign Dividends, Interest & Capital Gains (Stocks/ETFs)',
      applicableRateOrVerdict: isZeroTax
        ? 'Verify local rules and home-country reporting'
        : 'Varies by residency status, remittance rules, and tax treaty',
      severity: isZeroTax || isTerritorial ? 'Favorable / Treaty Protected' : 'Moderate / Remittance Rule',
      detailedExplanation: `Check whether capital gains or overseas dividends are taxed on a worldwide, territorial, or remittance basis in ${country.name}. This is general information, not tax advice.`,
    },
    {
      category: 'Wealth, Inheritance & Financial Transaction Taxes',
      applicableRateOrVerdict:
        id === 'spain' || id === 'france' || id === 'colombia' || id === 'norway' || id === 'switzerland'
          ? 'Net Wealth / Solidarity Thresholds Apply to High Net Worth'
          : id === 'ecuador'
          ? '0% Wealth Tax (5% ISD Outbound Wire Tax Applies)'
          : '0% Net Wealth Tax on Retirees',
      severity:
        id === 'spain' || id === 'france' || id === 'colombia' || id === 'ecuador'
          ? 'Moderate / Remittance Rule'
          : '0% Tax / Exempt',
      detailedExplanation:
        id === 'spain'
          ? 'Spain levies a regional Wealth Tax (Impuesto sobre el Patrimonio) on net assets above €700k–€3M depending on autonomous community (Andalusia and Madrid offer generous reliefs/credits).'
          : id === 'ecuador'
          ? 'Ecuador has no wealth tax, but charges a 5% ISD tax when sending money OUT of Ecuador—so only wire in what you plan to spend or invest locally.'
          : `${country.name} does not levy an annual net wealth tax on standard retiree portfolios.`,
    },
  ];

  const review=['malaysia','greece','colombia','mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(id);
  if(review){
    taxRulesMatrix.splice(0,taxRulesMatrix.length,...[
      ['Pensions','Identify the payer','Separate public service pensions from private plans. Compare source taxation, local rules and any treaty relief.'],
      ['Savings','Preserve evidence','Keep pre-move statements and separate capital from dividends, gains and pension receipts.'],
      ['Investments','Record cost basis','Keep acquisition dates, purchase costs and exchange records before moving a portfolio.'],
      ['Remote work','Check payroll','Identify where duties are performed. Immigration permission does not settle social contributions or employer registration.'],
      ['Reporting','Check both jurisdictions','Ask about foreign assets, withholding and credit deadlines in both countries.']
    ].map(([category,applicableRateOrVerdict,detailedExplanation])=>({category,applicableRateOrVerdict,detailedExplanation,severity:'Progressive Worldwide Tax' as const})));
  }
  const es=id==='spain';
  const pt = country.id === 'portugal'||es;
  const transferNote = 'Keep statements separating original savings from interest, gains and pension income. Moving cash alone does not determine its tax treatment. Check the source and date of each amount.';
  if(es){
    taxRulesMatrix.splice(0,taxRulesMatrix.length,...[
      ['Residence','IRPF article 9','More than 183 days in a calendar year or a main economic base in Spain can establish residence. Check family presumptions and how temporary absences count.'],
      ['Pensions','Classify each payer','Check government service, occupational, social security and lump sums separately under the treaty with the source country.'],
      ['Investments','Keep original records','Document acquisition cost, distributions and exchange rates. Home-country tax advantages may not carry over.'],
      ['Wealth and reporting','Check your region','Review wealth and solidarity taxes separately from foreign asset declarations. Exemptions and filing obligations vary.'],
      ['Remittances','Separate cash from transfers','A bank transfer may trigger a source-of-funds request. A cash declaration is a different obligation.']
    ].map(([category,applicableRateOrVerdict,detailedExplanation])=>({category,applicableRateOrVerdict,detailedExplanation,severity:'Progressive Worldwide Tax' as const})));
  }
  if(pt&&!es){
    taxRulesMatrix.splice(0,taxRulesMatrix.length,...[
      ['Tax residence','CIRS Article 16','More than 183 days, consecutive or otherwise, in a 12-month period starting or ending in the year can qualify. A home indicating habitual residence may qualify sooner. Check exceptions and partial-year dates.'],
      ['Taxable income','CIRS Article 15','Residents generally report worldwide income. Non-residents generally face Portuguese tax on Portuguese-source income. A treaty may alter taxing rights.'],
      ['General rates','CIRS Article 68','The published table runs from 12.2% on the first EUR 8,342 of taxable income to 48% on the slice above EUR 86,634. These are marginal rates. Check regional rules, deductions, surtaxes and your filing year.'],
      ['Pensions','Identify the payer and scheme','Separate government service, private occupational, social security and lump-sum payments. Read the relevant treaty for each and confirm withholding, relief and any protected NHR status. Do not budget for a blanket pension discount.'],
      ['Investments','Check the disposal date','Interest, dividends and gains may be subject to separate rates. Preserve acquisition costs, currency records and evidence of foreign tax paid.'],
      ['Property and estates','Obtain a separate assessment','Check municipal property tax, stamp duty and succession rules before buying property or transferring ownership.']
    ].map(([category,applicableRateOrVerdict,detailedExplanation])=>({category,applicableRateOrVerdict,detailedExplanation,severity:'Progressive Worldwide Tax' as const})));
  }
  const savingStrategies: SavingStrategyTip[] = [
    {
      title: '1. Eliminate the 3.5% Retail Bank FX Markup Using Wise + Schwab',
      type: 'Remittance & FX Fee Saver',
      estimatedAnnualSavingsUSD: '$1,450 – $2,200 / year',
      description: `A retiree transferring $3,500/month via a traditional US/UK/Canadian bank loses ~$150 every single month in hidden exchange-rate spreads and SWIFT intermediary fees.`,
      actionStep: `Open a Wise Multi-Currency account and a Charles Schwab Investor Checking account BEFORE leaving your home country. Link them via ACH/Faster Payments so your monthly transfers to ${country.name} cost less than 0.45%.`,
    },
    {
      title: `2. Never Accept "Dynamic Currency Conversion" at ${country.name} ATMs or Card Terminals`,
      type: 'Remittance & FX Fee Saver',
      estimatedAnnualSavingsUSD: '$480 – $900 / year',
      description: `Local ATMs and point-of-sale machines in ${country.name} will ask: "Would you like to be charged in USD/GBP/EUR with a guaranteed conversion rate?" Saying YES triggers a 6% to 10% predatory markup.`,
      actionStep: `Always choose "Continue Without Conversion" and pay or withdraw strictly in ${country.currency} (${country.currencySymbol}). Let Visa/Mastercard’s 0.2% wholesale network rate handle the conversion.`,
    },
    {
      title: '3. Segregate "Clean Capital" Principal from Post-Move Income Accounts',
      type: 'Legal Expat Tax Optimization',
      estimatedAnnualSavingsUSD: '$2,500 – $12,000 / year',
      description: `When moving to ${country.name} (especially in remittance-basis or worldwide tax jurisdictions), tax authorities treat mixed bank accounts as "income first" whenever you wire money into the country.`,
      actionStep: `Before your residency starts, place your existing post-tax savings into Account A ("Pre-Move Principal") and route all new dividends, interest, and pensions into Account B. Remit living or property funds from Account A completely tax-free.`,
    },
    {
      title: `4. Batch Transfers Quarterly & Use Limit Orders on FX Spikes`,
      type: 'Remittance & FX Fee Saver',
      estimatedAnnualSavingsUSD: '$600 – $1,500 / year',
      description: `Converting money automatically on the 1st of every month exposes you to short-term currency dips and 12 separate fixed wire fees per year.`,
      actionStep: `Keep a 3-to-6 month buffer in your local ${country.name} bank account and set an automated "Target Rate Limit Order" on Wise or OFX so your USD/EUR converts automatically when the exchange rate hits a 90-day high.`,
    },
    {
      title: '5. Check investment tax treatment before relocating',
      type: 'Legal Expat Tax Optimization',
      estimatedAnnualSavingsUSD: 'Individual assessment required',
      description: 'Tax residence may begin before 183 days. Foreign accounts can lose preferential treatment after a move.',
      actionStep: 'Ask a cross-border adviser about cost basis, reporting and the tax consequences of any proposed sale before trading.',
    },
    {
      title: `6. Register Inbound Property Wires Properly with the Central Bank`,
      type: 'Legal Expat Tax Optimization',
      estimatedAnnualSavingsUSD: 'Protects 100% of Property Resale Capital',
      description: `In many countries, if you wire $150,000+ for a condo or villa as a casual personal transfer instead of an official "Foreign Real Estate Investment Wire," you face delays or penalties when selling the property later.`,
      actionStep: `When wiring property or visa-deposit capital into ${country.name}, instruct the receiving local bank’s FX desk to issue an official Foreign Exchange Investment Certificate (e.g., FET Form / Formulario 4 / Bank Certificate) in your name.`,
    },
  ];

  if(es){
    savingStrategies.splice(0,savingStrategies.length,...['Compare the final euros delivered including fees.','Retain year-end statements and acquisition records.','Check your pension treaty before electing a lump sum.'].map((title,i)=>({...savingStrategies[i],title,description:title,estimatedAnnualSavingsUSD:'Individual assessment',actionStep:'Ask for written terms before making a transfer or withdrawal.'})));
  }
  const accountOpeningChecklist = pt ? [
    '1. Request the bank’s resident or non-resident checklist. Ask whether it accepts remote applications.',
    '2. Bring valid identification and proof of address. Confirm the accepted format and age of each document.',
    es?'3. Confirm NIE and tax identification requirements with the branch.':'3. Ask whether a Portuguese NIF is necessary or a foreign tax identifier is accepted. Check fiscal representation separately.',
    '4. Document your pension or other income and the source of transferred savings. Declare all applicable tax residences.',
    '5. Compare account fees, deposit protection and transfer limits. Confirm how to regain access after changing your mobile number.'
  ] : [
    `1. Obtain your local tax identification number (${localTaxIdName})—required before opening any resident or non-resident checking account in ${country.name}.`,
    `2. Bring your valid passport + 2 secondary IDs, apostilled proof of retirement/pension income (last 3–6 months of bank statements), and a local residential lease or utility bill.`,
    `3. U.S. persons only (FATCA compliance): If you are a U.S. citizen or U.S. tax person, bring your SSN and a signed IRS Form W-9; choose Tier-1 banks in ${country.capital} or ${country.topCities[0]?.name || country.capital} with a FATCA compliance desk.`,
    `4. Keep your home-country phone number active on a low-cost eSIM (e.g., Tello, Google Fi, or Ultra Mobile) so you can continue receiving 2-Factor Authentication (2FA) SMS codes from your home banks.`,
    `5. U.S. persons only: File FinCEN Form 114 ("FBAR") if aggregate foreign financial accounts exceed US$10,000 at any point during the calendar year. Other nationalities should check home-country foreign asset reporting rules.`,
  ];

  return {
    countryId: country.id,
    countryName: country.name,
    taxRegimeClassification: id in fiveEditions ? "Income by source and tax residence" : taxRegimeClassification,
    headlineSummary: review||pt ? country.visa.taxStatus : `Comprehensive banking, cross-border remittance cost benchmarks, and expat retirement tax rules for relocating to ${country.name} (${country.currency}).`,
    inboundRemittanceTaxedVerdict: id==="austria"||review||pt?'Review the underlying income':inboundRemittanceTaxedVerdict,
    inboundRemittanceExplanation: review||pt?transferNote:inboundRemittanceExplanation,
    localTaxIdName,
    depositInsuranceLimit:['mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(id)?'Verify the institution, covered account type, currency and current protection limit before transferring savings.':depositInsuranceLimit,
    centralBankReportingThreshold:['mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(id)?'Ask both banks for source-of-funds documentation and reporting rules for this payment.':centralBankReportingThreshold,
    averageMonthlyFxCostOn3000USD: 148,
    fintechCostOn3000USD: 16,
    banks:id==='austria'?banks.map((b,i)=>({...b,englishSupport:'Ask about app, telephone and branch support separately.',multiCurrencyAccounts:'Request a tariff for the currencies you plan to hold.',expatOnboardingEase:'Check eligibility' as typeof b.expatOnboardingEase,atmAndWireHighlights:[
 'Check whether your local branch handles cash, what the monthly package includes and how to recover access if your registered phone changes. Confirm whether two accounts share one deposit licence.',
 'Ask for the current account information sheet. Compare domestic transfers, card charges, cash withdrawal limits and fees for an incoming pension. Ask which documents are available in English.',
 'Check how the bank handles incoming wires from outside the euro area. Request intermediary bank charges and a quote for converting the typical pension payment at the time of receipt.',
 'Confirm eligibility in your home jurisdiction. Ask about limits, conversion margins and local operator charges. A reimbursement policy can exclude some cash machines or transaction types.'
 ][i],bestForRetirees:['Confirm your preferred branch and the procedure for a trusted person to assist if needed.','Check whether pension statements can be downloaded for a residence renewal.','Ask how long a first transfer may be held while documents are reviewed.','Keep a second card with a different issuer for travel interruptions.'][i]})):['malaysia','greece','colombia','mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(id)?banks.map(b=>({...b,
      atmAndWireHighlights:'Confirm current transfer fees, cash withdrawal limits and third-party ATM fees in the account terms.',
      bestForRetirees:'Check eligibility by residence and available currencies before moving a pension payment.'
    })):banks,
    accountOpeningChecklist:id==='austria'?[
 'Request a written checklist for your residence status. Ask which documents can be supplied before arrival and which require an appointment in Austria.',
 'Bring accepted identification and address evidence. Check translation and certification requirements before paying for copies. Keep pension awards and account statements available for the source-of-funds review.',
 'List all tax residences and taxpayer numbers. If US reporting applies, check FATCA forms and foreign account reporting independently. Do not rely on the account opening process to satisfy personal filing duties.',
 'Verify access to authentication codes after changing SIM or address. Test online access before redirecting a regular pension and retain a backup way to pay household bills.',
 'Record incoming payment references and reconcile the original pension payment with the net euro credit. Keep statements for tax filings and future immigration checks.'
 ]:review?['Request the bank’s current eligibility checklist.', 'Bring valid identification and accepted proof of address.', 'Ask which local tax ID and residence documents apply.', 'Prepare source-of-funds and tax residence evidence.', 'Confirm fees and remote access before funding the account.']:accountOpeningChecklist,
    remittanceChannels:id==='austria'?remittanceChannels.map((c,i)=>({...c,transferFeeStructure:'Request a dated quote including fees, spread and any correspondent charges.',fxSpreadPercent:'Compare against the same reference time',typicalCostOn3000USD:'Quote required',settlementSpeed:'Check cut-off times, weekends and identity reviews.',idealUseCase:[
 'For regular pension income compare two providers using the same currency pair and amount. Record the amount received after all fees and how long the quote remains valid.',
 'For everyday cash use compare card issuer conversion, cash handling fees and the local ATM charge. Ask whether any reimbursement excludes a third-party surcharge.',
 'For a property deposit agree the recipient currency and payment deadline first. Check who bears transfer costs and obtain a written quote for the required net amount.',
 'For bank wires check beneficiary details, international transfer limits and any required payment references. Ask when the recipient can use the funds and how a delayed payment is traced.'
 ][i],proTip:'Record the net credit and compare it to the quote. Currency movements can change the result even if a provider advertises no fee.'})):['malaysia','greece','colombia','mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(id)?remittanceChannels.map(c=>({
      ...c,transferFeeStructure:'Request an itemised fee quote for this route.',fxSpreadPercent:'Compare the quoted rate to a same-time mid-market rate.',
      typicalCostOn3000USD:'Quote required',settlementSpeed:'Check cut-off times, weekends and any compliance review.',
      idealUseCase:'Compare the final amount received after all fees.',proTip:'Check account eligibility and transfer limits before sending funds.'
    })):review?remittanceChannels.map(c=>({...c,typicalCostOn3000USD:'Quote required',idealUseCase:'Compare recipient amount after the spread, fixed fees and intermediary charges.'})):remittanceChannels,
    taxRulesMatrix:id==='austria'?taxRulesMatrix.map((row,i)=>({...row,severity:'Check individually' as typeof row.severity,applicableRateOrVerdict:['Trace original funds','Home and habitual stay','Check pension category','Check treaty article','Review each security','Review the transaction'][i],detailedExplanation:[
 'A transfer amount alone does not identify taxable income. Keep statements showing opening capital, subsequent earnings, sale dates and the trail between accounts.',
 'An available home may create residence early. A six-month stay can have consequences from the start of the stay. Keep dates and evidence of homes and personal ties in both countries.',
 'Check whether a lump sum and periodic payments receive different treatment. Retain records of contributions and prior tax. Do not assume a home-country exemption carries over.',
 'Separate government service from statutory social insurance. Identify the payer, service history and applicable treaty before requesting withholding relief.',
 'List dividends, interest, fund distributions and realised gains separately. Ask about local reporting for foreign brokers, acquisition costs and any credit for tax already withheld.',
 'Separate gifts, inheritance, securities transactions and property transfers. Check reporting duties, valuation and local charges before transferring assets.'
 ][i]})):taxRulesMatrix,
    savingStrategies:id==='austria'?savingStrategies.map((s,i)=>({...s,estimatedAnnualSavingsUSD:'Compare quotes',title:['Price the same transfer','Check ATM conversion','Separate capital and earnings','Manage currency timing','Record arrival dates','Verify settlement instructions'][i],description:['Compare the euros delivered after the sending fee, spread and receiving fee.','An ATM may quote a home-currency conversion. Your issuer may also charge for local currency withdrawals.','A closing statement before the move helps explain later transfers.','Holding a euro reserve can smooth essential payments but also creates exchange exposure.','Residence and tax dates can differ even within a single visit.','A large transfer may require proof of source and purpose.'][i],actionStep:['Request two simultaneous quotes for the same amount.','Compare the displayed rate with card terms before confirming.','Retain sale contracts, tax returns and statements.','Model one month of essential bills at a less favourable rate.','Record days, accommodation and work before the first trip.','Confirm beneficiary details through a separate trusted channel.'][i]})):review?savingStrategies.slice(0,2).map((s,i)=>({...s,title:i?'Document incoming funds':'Compare transfer quotes',estimatedAnnualSavingsUSD:'Depends on the quote',description:i?transferNote:'Compare same-day quotes for the same destination account.',actionStep:i?'Retain statements and transaction confirmations.':'Compare the final amount delivered.'})):savingStrategies,
  };
}
