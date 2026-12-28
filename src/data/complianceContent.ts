export type CompliancePageId =
  | 'terms'
  | 'privacy'
  | 'refund-policy'
  | 'delivery-policy'
  | 'about'
  | 'contact'
  | 'disclaimer'
  | 'cookie-policy'
  | 'methodology';

export interface ComplianceSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  note?: string;
}

export interface CompliancePageContent {
  id: CompliancePageId;
  path: string;
  navLabel: string;
  category: 'company' | 'legal';
  title: string;
  seoTitle: string;
  seoDescription: string;
  subtitle: string;
  lastUpdated: string;
  summaryHighlight?: string;
  sections: ComplianceSection[];
}

export const COMPLIANCE_BUSINESS_INFO = {
  brandName: 'ReFIREly',
  websiteUrl: 'https://refirely.com',
  legalProprietor: 'V SREE LAKSHMI',
  businessStructure: 'Indian sole proprietorship operated by V SREE LAKSHMI under the brand name ReFIREly',
  businessStructureNote: 'Subject to confirmation against the Udyam Registration certificate.',
  gstStatus: 'Currently not registered under GST.',
  registeredAddressLines: [
    'House No. 1/441-16-1, Maruthi Nagar',
    'Cuddapah (Kadapa), YSR District',
    'Andhra Pradesh, PIN 516001',
    'India',
  ],
  registeredAddressSingleLine:
    'House No. 1/441-16-1, Maruthi Nagar, Cuddapah (Kadapa), YSR District, Andhra Pradesh, PIN 516001, India',
  supportEmail: 'hola@refirely.com',
  supportPhoneDisplay: '+91 888 555 0876',
  supportPhoneHref: 'tel:+918885550876',
  whatsappHref: 'https://wa.me/918885550876',
  supportHours: 'Monday to Friday, 10:00 AM – 6:00 PM IST',
  responseSla: 'Typically within 2 business days',
  grievanceOfficerName: 'V SREE LAKSHMI',
  grievanceOfficerEmail: 'hola@refirely.com',
  jurisdiction: 'Laws of India; courts at Kadapa, Andhra Pradesh',
  productType: 'Digital country retirement and relocation research dossiers in PDF format',
  deliveryMethod: 'Digital downloads only; no physical shipping',
  plannedPaymentProcessor: 'Razorpay (planned — payment checkout is not live yet)',
  lastUpdated: '22 December 2026',
} as const;

export const COMPLIANCE_PAGES: CompliancePageContent[] = [
  {
    id: 'terms',
    path: '/terms',
    navLabel: 'Terms & Conditions',
    category: 'legal',
    title: 'Terms and Conditions',
    seoTitle: 'Terms and Conditions | ReFIREly',
    seoDescription:
      'Terms and conditions governing use of ReFIREly, free relocation research tools, member accounts, and planned digital PDF country dossier purchases.',
    subtitle:
      'These terms govern your access to refirely.com, our relocation research tools, community features, and any digital PDF dossiers made available for download or future purchase.',
    lastUpdated: '24 December 2026',
    summaryHighlight:
      'Free member downloads remain available. Individual sales and paid memberships are proposed. Viewing prices, signing up or downloading a free edition creates no payment obligation.',
    sections: [
      {
        id: 'operator',
        heading: '1. About the Operator',
        paragraphs: [
          `This website (https://refirely.com) is owned and operated by ${COMPLIANCE_BUSINESS_INFO.businessStructure} (registered address: ${COMPLIANCE_BUSINESS_INFO.registeredAddressSingleLine}).`,
          `Business structure status: ${COMPLIANCE_BUSINESS_INFO.businessStructureNote} ${COMPLIANCE_BUSINESS_INFO.gstStatus}`,
        ],
      },
      {
        id: 'acceptance',
        heading: '2. Acceptance of Terms',
        paragraphs: [
          'By browsing ReFIREly, creating an account, downloading any digital PDF dossier, or using any interactive calculator or community feature, you agree to these Terms and Conditions and to our Privacy Policy, Cookie Policy, and Disclaimer.',
          'If you do not agree with these terms, please do not use the website or download dossiers from it.',
        ],
      },
      {
        id: 'current-vs-planned',
        heading: '3. Free access and proposed purchases',
        paragraphs: [
          'You can use the country guides, comparison tools and calculators for free. Preview a six-page sample or a one-page contents index without an account. Sign in to download free member editions.',
          'Paid checkout is unavailable. We plan to use Razorpay for payments. A one-time purchase would include the selected PDF edition and 12 months of online access to that destination, with no automatic renewal. You could keep the PDF after online access ends.',
          'Prices on the membership page are estimates in USD. Before any payment, review the edition or plan, total price, currency, taxes, discounts and any renewal terms at checkout. We will ask for separate consent before setting up automatic payments.',
        ],
      },
      {
        id: 'membership',
        heading: '3A. Proposed memberships and PDF credits',
        paragraphs: [
          'Monthly and annual plans would include premium online research across all 209 destinations. Both would include unlimited comparison PDF exports for up to four destinations. Monthly members could purchase individual dossiers separately. Annual members would receive three Standard dossier credits per paid year.',
          'One credit would unlock one Standard PDF edition. Reading online, exporting comparisons and downloading the same edition again would use no credits. Unused credits would expire at the end of the paid year.',
          'If you opt into renewal, billing would repeat monthly or annually according to the plan. You could cancel renewal in My Membership before the next billing date. Access would continue through the paid term. You could keep redeemed PDFs for personal use.',
        ],
      },
      {
        id: 'licensing',
        heading: '4. Digital Dossier Licence (Personal Use Only)',
        paragraphs: [
          'You may save and print a dossier for your own personal, non-commercial research. This licence covers free, purchased and redeemed editions. It does not transfer copyright or include future editions. Expiry of online access alone would not end your right to use a legitimately acquired copy.',
        ],
        bullets: [
          'You may not resell, redistribute, sublicense, republish, share publicly, or upload ReFIREly PDF dossiers to file-sharing sites, public drives, marketplaces, or social groups.',
          'You may not remove copyright notices, source attributions, edition labels, or ReFIREly branding from any dossier.',
          'Commercial, agency, client-advisory, or bulk institutional use requires prior written permission from ReFIREly at hola@refirely.com.',
        ],
      },
      {
        id: 'ip',
        heading: '5. Intellectual Property Rights',
        paragraphs: [
          'All original written content, layouts, charts, visual assets, software code, calculators, branding, logos, and compiled dossier structures on ReFIREly are owned by or licensed to V SREE LAKSHMI operating under the brand name ReFIREly, and are protected under applicable Indian and international intellectual property laws.',
          'Third-party names, official government portal links, flags, and publicly referenced laws remain the property of their respective owners and authorities.',
        ],
      },
      {
        id: 'accounts',
        heading: '6. Account Registration & User Responsibilities',
        paragraphs: [
          'Certain features—such as saving favourite countries, maintaining private journal notes, sending direct messages, posting in community forums, and unlocking full PDF dossier downloads—require registering an account via Firebase Authentication (Email/Password or Google Sign-In).',
        ],
        bullets: [
          'You are responsible for keeping your login credentials secure and for activity carried out under your account.',
          'You must provide accurate information and must not impersonate another person, submit spam, post unlawful or abusive content, or misuse community or messaging features.',
          'We may suspend or remove accounts or user content that violate these terms, harm other users, or pose a security or abuse risk.',
        ],
      },
      {
        id: 'accuracy',
        heading: '7. Informational Purpose & No Professional Advice',
        paragraphs: [
          'All content on ReFIREly—including country budgets, FIRE estimates, visa summaries, tax notes, healthcare indicators, exchange rates, safety notes, and PDF dossiers—is provided for general informational and research purposes only. It is not legal, tax, financial, investment, medical, or immigration advice.',
          'ReFIREly is not a SEBI-registered investment adviser, a law firm, a licensed tax practitioner, or a licensed immigration consultancy. Please review our full Financial, Tax, Legal and Immigration Disclaimer at /disclaimer.',
        ],
      },
      {
        id: 'limitation',
        heading: '8. Availability & Limitation of Liability',
        paragraphs: [
          'We aim to keep ReFIREly accurate and available, but we do not guarantee uninterrupted access, error-free software, or complete real-time accuracy across every country regulation. Country laws, visa thresholds, taxes, fees, and exchange rates change frequently.',
          'To the maximum extent permitted by applicable law, ReFIREly and its proprietor shall not be liable for any indirect, incidental, consequential, or reliance-based loss arising from your use of the website, calculators, community posts, or downloaded dossiers. Nothing in these terms excludes liability or consumer rights that cannot be excluded under Indian law.',
        ],
      },
      {
        id: 'changes',
        heading: '9. Changes to These Terms',
        paragraphs: [
          'We may update these Terms and Conditions from time to time as ReFIREly evolves—for example, when paid PDF dossier checkout launches. The updated date will always be displayed at the top of this page.',
        ],
      },
      {
        id: 'governing-law',
        heading: '10. Governing Law & Jurisdiction',
        paragraphs: [
          `These Terms and Conditions are governed by the ${COMPLIANCE_BUSINESS_INFO.jurisdiction}. Any disputes arising in connection with ReFIREly shall be subject to the exclusive jurisdiction of the competent courts at Kadapa, Andhra Pradesh, India.`,
        ],
      },
      {
        id: 'contact',
        heading: '11. Contact & Grievance Officer',
        paragraphs: [
          `For questions regarding these terms, contact us at ${COMPLIANCE_BUSINESS_INFO.supportEmail} or ${COMPLIANCE_BUSINESS_INFO.supportPhoneDisplay} (Phone / WhatsApp), ${COMPLIANCE_BUSINESS_INFO.supportHours}.`,
          `Grievance Officer: ${COMPLIANCE_BUSINESS_INFO.grievanceOfficerName} (${COMPLIANCE_BUSINESS_INFO.grievanceOfficerEmail}).`,
        ],
      },
    ],
  },
  {
    id: 'privacy',
    path: '/privacy',
    navLabel: 'Privacy Policy',
    category: 'legal',
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy | ReFIREly',
    seoDescription:
      'Learn how ReFIREly collects, uses, stores, and protects personal information across Firebase Authentication, Cloud Firestore, Google services, and planned Razorpay payments.',
    subtitle:
      'This Privacy Policy explains what information ReFIREly actually collects, the third-party services that power the website, how planned payment processing will work, and how you can access or delete your data.',
    lastUpdated: '24 December 2026',
    summaryHighlight:
      'ReFIREly is not GDPR-certified and does not claim third-party security certifications. We collect only the data needed to run accounts, saved research features, community tools, feedback, analytics, and future digital orders.',
    sections: [
      {
        id: 'who-we-are',
        heading: '1. Data Controller / Operator',
        paragraphs: [
          `This website is operated by ${COMPLIANCE_BUSINESS_INFO.businessStructure}, located at ${COMPLIANCE_BUSINESS_INFO.registeredAddressSingleLine}.`,
          `For privacy questions or data requests, email ${COMPLIANCE_BUSINESS_INFO.supportEmail} (Grievance Officer: ${COMPLIANCE_BUSINESS_INFO.grievanceOfficerName}).`,
        ],
      },
      {
        id: 'data-collected',
        heading: '2. Personal Data We Actually Collect',
        paragraphs: [
          'Depending on how you use ReFIREly, we may collect and store the following categories of information:',
        ],
        bullets: [
          'Account & Authentication Data: Email address, display name, username/handle, account ID, profile photo (if provided or supplied by Google Sign-In), and authentication records managed via Firebase Authentication.',
          'Profile & Relocation Preferences: Optional fields you enter such as nationality/passport preference, origin or residing country, saved countries, comparison selections, checklist tasks, personal financial/FIRE inputs, Digital Passport details, and private country journal notes.',
          'Community & Messaging Data: Posts or comments in community threads, meetup RSVPs, direct messages exchanged with other members, and public profile fields you choose to display.',
          'Dossier Downloads & Mentor Records: Records of dossier PDFs you download (country, edition, timestamp/user ID), feedback reports you submit, and (if you choose to apply) Thailand mentor application or booking details.',
          'Technical & Analytics Data: Device/browser type, approximate usage events, page views, and referral/conversion events processed through Google Tag Manager, Google Analytics 4, and Google Ads.',
        ],
      },
      {
        id: 'how-used',
        heading: '3. How We Use Your Information',
        bullets: [
          'To create and manage your account and authenticate sign-ins.',
          'To sync your saved countries, relocation checklists, journal notes, customised nationality settings, and direct messages across devices.',
          'To generate customised PDF dossiers when you request them and track download history inside the platform.',
          'To review feedback reports, provide customer support, and respond to inquiries or grievances.',
          'To measure website performance, diagnose errors, and understand signup/feature usage via analytics.',
          'To prevent spam, abuse, fraud, and unauthorised access.',
        ],
        paragraphs: ['We do not sell your personal information to third-party data brokers.'],
      },
      {
        id: 'services-used',
        heading: '4. Third-Party Services Currently Used',
        paragraphs: [
          'ReFIREly relies on the following third-party services to operate the live website:',
        ],
        bullets: [
          'Firebase Authentication (Google): Handles email/password and Google Sign-In authentication.',
          'Cloud Firestore & Firebase Hosting (Google): Hosts the web application and stores account, preference, journal, community, messaging, feedback, mentor, and download records.',
          'Meta Pixel (optional ads consent) processes browser and page information, a pseudonymous order event ID, currency and purchase value to measure advertising results. Withdraw consent through Analytics preferences.',
          'Google Tag Manager (GTM-N9HJNPS6), Google Analytics 4 (G-BF5ZNE0F65) & Google Ads (AW-18574633773): Measure site traffic, virtual page views, feature events, and signup conversions.',
          'Google Maps Platform: Powers interactive mapping features such as the Scout & Hop route map.',
          'Google Fonts: Serves website typography.',
        ],
      },
      {
        id: 'planned-razorpay',
        heading: '5. Planned Payment Processing (Razorpay)',
        paragraphs: [
          'ReFIREly does not currently take online payments. If paid checkout launches, Razorpay would process payment credentials. ReFIREly would not store full card numbers, security codes, UPI PINs or banking passwords.',
          'We would link your account and email to the order, plan or edition, amount, currency, payment reference and status. For subscriptions we would also record renewal consent, billing dates, cancellation status and credit use. These records would help us verify payments, deliver access, prevent duplicate charges, handle refunds and meet accounting obligations.',
          'A delivery email would include a link to sign in. We would use your email address and order details to send service notices through our email provider. We would retain billing and dispute records as needed for those purposes and applicable legal obligations.',
        ],
      },
      {
        id: 'international-transfers',
        heading: '6. Cross-Border Processing & Security',
        paragraphs: [
          'Because Google Firebase, Google Analytics, and related cloud services operate global infrastructure, your data may be processed on servers located outside India in accordance with those providers’ terms and safeguards.',
          'We use Firebase security rules and HTTPS transport encryption provided by our hosting platform to help protect stored records. However, no internet transmission or electronic storage system is completely secure, and we do not make absolute security guarantees.',
        ],
      },
      {
        id: 'retention-deletion',
        heading: '7. Data Retention & Account Deletion Requests',
        paragraphs: [
          'We retain account and saved workspace records for as long as your account remains active or as needed to provide the services you use.',
          `To request deletion of your account or personal data, email ${COMPLIANCE_BUSINESS_INFO.supportEmail} from your registered email address. We will process verified deletion requests within 30 days, except where certain records must be retained to comply with applicable laws, tax/accounting obligations, dispute resolution, or fraud prevention.`,
        ],
      },
      {
        id: 'privacy-rights',
        heading: '8. Your Privacy Rights (India DPDP & GDPR Where Applicable)',
        paragraphs: [
          'Depending on where you live—including India (under applicable data protection laws such as the Digital Personal Data Protection Act, 2023 as implemented) and the European Economic Area / UK (under GDPR / UK GDPR where applicable)—you may have rights to request access to, correction of, deletion of, or restriction/objection to processing of your personal data, or to withdraw consent for optional processing.',
          'Please note that ReFIREly is not formally GDPR-certified. We handle valid privacy requests in good faith through our support email.',
        ],
      },
      {
        id: 'children',
        heading: '9. Children’s Privacy',
        paragraphs: [
          'ReFIREly is intended for adults researching relocation, retirement, and international travel. We do not knowingly collect personal information from children under 18 without parental consent.',
        ],
      },
      {
        id: 'contact',
        heading: '10. Contact & Grievance Redressal',
        paragraphs: [
          `Email: ${COMPLIANCE_BUSINESS_INFO.supportEmail}`,
          `Phone / WhatsApp: ${COMPLIANCE_BUSINESS_INFO.supportPhoneDisplay} (${COMPLIANCE_BUSINESS_INFO.supportHours})`,
          `Grievance Officer: ${COMPLIANCE_BUSINESS_INFO.grievanceOfficerName} (${COMPLIANCE_BUSINESS_INFO.grievanceOfficerEmail})`,
          `Address: ${COMPLIANCE_BUSINESS_INFO.registeredAddressSingleLine}`,
        ],
      },
    ],
  },
  {
    id: 'refund-policy',
    path: '/refund-policy',
    navLabel: 'Refund & Cancellation Policy',
    category: 'legal',
    title: 'Refund and Cancellation Policy',
    seoTitle: 'Refund and Cancellation Policy | ReFIREly',
    seoDescription:
      'ReFIREly refund and cancellation policy for digital PDF retirement and relocation dossiers, duplicate payments, failed delivery, and statutory consumer rights.',
    subtitle:
      'Learn how to stop future renewals, report a payment problem or request a refund if paid services launch.',
    lastUpdated: '24 December 2026',
    summaryHighlight:
      'Paid checkout and recurring billing are unavailable. The proposed terms below preserve your rights under applicable consumer law.',
    sections: [
      {
        id: 'scope',
        heading: '1. Scope & Current Status',
        paragraphs: [
          'These proposed terms cover one-time PDF purchases and monthly or annual memberships. No payment is due for free member downloads.',
          'Free web tools, free 1-page dossier index PDFs, and free 6-page preview PDFs involve no charge and no refund obligation. We encourage reviewing the free website dossier and sample preview PDFs before any paid purchase.',
        ],
      },
      {
        id: 'general-rule',
        heading: '2. Delivered PDFs and membership cancellations',
        paragraphs: [
          'Once you receive working access to a purchased PDF, a change of mind generally would not qualify for a refund. The exceptions below apply.',
          'For subscriptions, cancel renewal in My Membership before the next billing date. If you cannot sign in, contact support promptly and keep a copy of your request. Cancellation would stop future renewals while preserving access through the paid period. It would not automatically refund the current period. You could keep redeemed editions.',
          'Nothing in this policy limits or removes any mandatory statutory consumer rights you may have under applicable Indian law or the laws of your jurisdiction.',
        ],
      },
      {
        id: 'exceptions',
        heading: '3. Eligible Refund Exceptions',
        paragraphs: [
          'If paid services launch, we would approve refunds for the following verified problems. Contact support if you believe a charge was unauthorised.',
        ],
        bullets: [
          'A duplicate charge for the same order or billing period, or a renewal charged after timely cancellation.',
          'Payment succeeded but we could not provide the purchased PDF, membership access or included credits after you reported the problem.',
          'The delivered edition was materially different from its description, corrupted or unreadable and we could not provide a suitable replacement.',
        ],
      },
      {
        id: 'not-eligible',
        heading: '4. When a refund would generally not apply',
        bullets: [
          'Change of mind after successfully downloading the dossier.',
          'Disagreement with independent estimates, opinions, or publicly sourced country benchmarks, or subsequent changes in government visa/tax rules after the dossier’s published data-reviewed date.',
          'Unused subscription time or expired credits when the promised service was available, subject to your legal rights.',
        ],
        paragraphs: [],
      },
      {
        id: 'how-to-request',
        heading: '5. How to Request Support or a Refund',
        paragraphs: [
          `Email ${COMPLIANCE_BUSINESS_INFO.supportEmail} from your account address with the order or payment reference, country or plan, transaction date and a brief description. For renewal disputes, include the date you requested cancellation. Never send passwords, one-time codes, PINs or full card details.`,
          `Support hours: ${COMPLIANCE_BUSINESS_INFO.supportHours}. We aim to respond ${COMPLIANCE_BUSINESS_INFO.responseSla.toLowerCase()}.`,
        ],
      },
      {
        id: 'processing',
        heading: '6. Refund Method & Timing',
        paragraphs: [
          'Approved refunds will be initiated back to the original payment method used for the transaction through the payment processor (planned: Razorpay). ReFIREly does not issue cash refunds. Once initiated, credit typically takes several business days to appear depending on your bank, card issuer, or UPI provider.',
        ],
        note: 'Exact refund settlement timelines vary by payment provider, bank, and holidays once a refund is initiated.',
      },
    ],
  },
  {
    id: 'delivery-policy',
    path: '/delivery-policy',
    navLabel: 'Digital Product Delivery Policy',
    category: 'legal',
    title: 'Digital Product Delivery Policy',
    seoTitle: 'Digital Product Delivery Policy | ReFIREly',
    seoDescription:
      'How ReFIREly delivers digital PDF country retirement and relocation dossiers electronically with no physical shipping.',
    subtitle:
      'ReFIREly provides digital research products only. We do not manufacture, sell, or ship physical books, printed copies, or merchandise.',
    lastUpdated: '24 December 2026',
    summaryHighlight:
      'Download free PDFs in your browser today. My Library and delivery emails for paid orders are planned. No physical items are shipped.',
    sections: [
      {
        id: 'digital-only',
        heading: '1. Digital Downloads Only — No Physical Shipping',
        paragraphs: [
          'All country retirement and relocation dossiers on ReFIREly are delivered strictly as downloadable PDF files. No physical parcel or printed booklet is shipped to your postal address.',
        ],
      },
      {
        id: 'current-delivery',
        heading: '2. Current Delivery (Live Website)',
        paragraphs: [
          'On the live website today, free 1-page Contents Index PDFs and free 6-page Showcase Preview PDFs download directly in your browser without registration. Full dossier PDF exports currently available on the platform download directly in your browser once you sign in to a free ReFIREly account.',
        ],
      },
      {
        id: 'planned-paid-delivery',
        heading: '3. Planned delivery after payment verification',
        paragraphs: [
          'Paid checkout is not available yet. The proposed process for purchases and redemptions is described below.',
        ],
        bullets: [
          'Once we verify payment, we aim to make the purchased edition available immediately in My Library. For subscriptions, verification would activate online access and credits. Redeeming one credit would add the selected edition to My Library.',
          'We plan to send a confirmation from hola@refirely.com with a link to My Library. Sign in with the account used for the order. We would not attach the PDF. If the email is delayed, check your library directly.',
          'If your account was charged and access is missing, avoid paying again. Send support the order reference so we can check the payment and restore access. We aim to resolve delivery issues within 2–3 business days. If delivery fails, see the refund policy.',
        ],
      },
      {
        id: 'requirements',
        heading: '4. Device & Software Requirements',
        paragraphs: [
          'PDF dossiers can be opened on standard desktop, tablet, or mobile devices using any modern web browser or PDF reader (such as Adobe Acrobat Reader, Apple Preview, or Chrome/Edge built-in PDF viewers).',
          'Because dossiers contain rich charts, embedded international fonts, and country imagery, a stable internet connection is recommended while generating or downloading the file.',
        ],
      },
      {
        id: 'troubleshooting',
        heading: '5. Delayed or Failed Downloads',
        paragraphs: [
          `For a free download, allow browser downloads, check your Downloads folder and try again. If the file is blank or still missing, email ${COMPLIANCE_BUSINESS_INFO.supportEmail} with the country, edition and browser. Free downloads have no payment reference.`,
        ],
      },
    ],
  },
  {
    id: 'about',
    path: '/about',
    navLabel: 'About Us',
    category: 'company',
    title: 'About ReFIREly',
    seoTitle: 'About Us | ReFIREly',
    seoDescription:
      'Learn about ReFIREly, an independent relocation and retirement research platform operated by V SREE LAKSHMI as an Indian sole proprietorship.',
    subtitle:
      'ReFIREly ("Where Your Freedom Goes Further") helps prospective retirees, early-retirement (FIRE) planners, and remote professionals research destinations worldwide with structured, transparent data.',
    lastUpdated: '24 December 2026',
    sections: [
      {
        id: 'who-operates',
        heading: 'Who Operates ReFIREly',
        paragraphs: [
          `ReFIREly is an ${COMPLIANCE_BUSINESS_INFO.businessStructure}.`,
          `Business status: ${COMPLIANCE_BUSINESS_INFO.businessStructureNote} ${COMPLIANCE_BUSINESS_INFO.gstStatus}`,
          `Registered / correspondence address: ${COMPLIANCE_BUSINESS_INFO.registeredAddressSingleLine}.`,
        ],
      },
      {
        id: 'what-we-build',
        heading: 'What We Offer Today',
        bullets: [
          'Country research dossiers across 209 destinations covering cost of living, retirement and remote-work visas, healthcare overviews, housing benchmarks, climate, safety, and local practical notes.',
          'Interactive planning tools including the FIRE & Geo-Arbitrage Calculator, Side-by-Side Country Comparison Studio, Global Visa Checker, Scout & Hop Trip Planner, and Digital Passport studio.',
          'Community discussion forums, expat meetups, and member-to-member messaging.',
          'Structured PDF dossier editions designed for offline reading, along with free 1-page index and 6-page preview PDFs.',
        ],
        paragraphs: [],
      },
      {
        id: 'planned-offerings',
        heading: 'Planned Future Offerings',
        paragraphs: [
          'We plan to offer individual country PDFs with 12 months of country access and monthly or annual memberships with Standard dossier credits included on Annual. Our pricing page explains the proposals. Paid checkout through Razorpay is not yet available.',
        ],
      },
      {
        id: 'what-we-are-not',
        heading: 'Important Independence & Role Disclosure',
        paragraphs: [
          'ReFIREly is an independent digital research and publishing platform. We are not a registered investment adviser, tax advisory firm, law firm, insurance broker, or licensed immigration consultancy.',
          'Our tools and dossiers are designed to help you ask better questions, compare destinations systematically, and cross-check official government portals—not to replace qualified professional advice tailored to your personal circumstances.',
        ],
      },
    ],
  },
  {
    id: 'contact',
    path: '/contact',
    navLabel: 'Contact Us',
    category: 'company',
    title: 'Contact Us',
    seoTitle: 'Contact Us | ReFIREly',
    seoDescription:
      'Contact ReFIREly customer support and Grievance Officer V SREE LAKSHMI via email, phone, WhatsApp, or postal mail in Kadapa, Andhra Pradesh, India.',
    subtitle:
      'Reach us for dossier support, data corrections, privacy/deletion requests, licensing inquiries, or grievance redressal.',
    lastUpdated: '24 December 2026',
    sections: [
      {
        id: 'support-channels',
        heading: 'Customer Support Channels',
        bullets: [
          `Email: ${COMPLIANCE_BUSINESS_INFO.supportEmail}`,
          `Phone / WhatsApp: ${COMPLIANCE_BUSINESS_INFO.supportPhoneDisplay}`,
          `Support Hours: ${COMPLIANCE_BUSINESS_INFO.supportHours}`,
          `Target Response Time: ${COMPLIANCE_BUSINESS_INFO.responseSla}`,
        ],
        paragraphs: [
          'You can also submit website feedback or flag a country data update directly using the in-app Feedback button on ReFIREly.',
        ],
      },
      {
        id: 'business-address',
        heading: 'Business & Correspondence Address',
        paragraphs: [
          COMPLIANCE_BUSINESS_INFO.businessStructure,
          COMPLIANCE_BUSINESS_INFO.registeredAddressLines.join(', '),
          COMPLIANCE_BUSINESS_INFO.gstStatus,
        ],
      },
      {
        id: 'grievance',
        heading: 'Grievance Officer & Complaint Resolution',
        paragraphs: [
          'For unresolved service, privacy or billing concerns, contact the Grievance Officer below. Include a short description, any previous support reference and the outcome you are seeking.',
        ],
        bullets: [
          `Name: ${COMPLIANCE_BUSINESS_INFO.grievanceOfficerName}`,
          `Email: ${COMPLIANCE_BUSINESS_INFO.grievanceOfficerEmail}`,
          `Phone / WhatsApp: ${COMPLIANCE_BUSINESS_INFO.supportPhoneDisplay}`,
          `Initial Response Target: ${COMPLIANCE_BUSINESS_INFO.responseSla}`,
        ],
      },
      {
        id: 'privacy-safety-note',
        heading: 'Before You Email Us',
        paragraphs: [
          'Please do not send sensitive identity documents (such as PAN cards, Aadhaar cards, passport scans, or bank statements) unsolicited by email or WhatsApp. Share only the details needed to resolve your question—such as the country dossier name, page/section, or order/payment reference ID.',
          'We will never ask for your password, one-time code, UPI PIN, card security code or full card number. If someone requests payment for a free download, stop and contact us directly.',
        ],
      },
    ],
  },
  {
    id: 'disclaimer',
    path: '/disclaimer',
    navLabel: 'Disclaimer',
    category: 'legal',
    title: 'Financial, Tax, Legal & Immigration Disclaimer',
    seoTitle: 'Financial, Tax, Legal & Immigration Disclaimer | ReFIREly',
    seoDescription:
      'Important disclaimer explaining the informational limits of ReFIREly calculators, visa rules, tax summaries, healthcare notes, safety scores, and PDF dossiers.',
    subtitle:
      'Please read this disclaimer carefully before relying on any figure, calculator output, visa pathway, tax summary, or country dossier published on ReFIREly.',
    lastUpdated: '24 December 2026',
    summaryHighlight:
      'ReFIREly is NOT a registered investment adviser, tax consultant, law firm, medical provider, or licensed immigration consultancy. All content is general information only.',
    sections: [
      {
        id: 'general-info',
        heading: '1. General Information Only',
        paragraphs: [
          'All content published on https://refirely.com and inside ReFIREly PDF dossiers is provided strictly for general educational, informational, and preliminary research purposes. Nothing on this platform constitutes personalized financial, investment, tax, legal, accounting, medical, insurance, or immigration advice.',
          'The same limits apply to free content, proposed paid editions and memberships. Before moving or committing money, check current immigration rules with the relevant authority, discuss tax and investment decisions with qualified advisers, and confirm medical care and coverage with your clinician and insurer.',
        ],
      },
      {
        id: 'financial-fire',
        heading: '2. Financial & FIRE Calculator Estimates',
        paragraphs: [
          'FIRE targets, 4% safe withdrawal rate (SWR) calculations, runway projections, corpus multiples, inflation stress tests, and currency conversions (including INR lakh/crore figures) are illustrative mathematical models. They do not predict actual market returns, inflation, exchange-rate movements, sequence-of-returns risk, taxes, or personal spending habits.',
          'Always consult a qualified, regulated financial adviser in your home and destination jurisdictions before making investment, retirement, or cross-border capital-allocation decisions.',
        ],
      },
      {
        id: 'tax-remittance',
        heading: '3. Tax, Remittance & Treaty Notes',
        paragraphs: [
          'Summaries covering tax residency days, foreign-income rules, Double Taxation Avoidance Agreements (DTAAs), India’s Liberalised Remittance Scheme (LRS), Tax Collected at Source (TCS), or bank/account changes upon becoming an NRI are provided as starting-point overviews only. Tax legislation, thresholds, and treaty interpretations change regularly and depend heavily on your specific income sources, domicile, and holding structures.',
          'Verify all cross-border tax and remittance filings with a licensed Chartered Accountant or cross-border tax specialist and the relevant tax authority.',
        ],
      },
      {
        id: 'immigration-visa',
        heading: '4. Immigration, Visas & Citizenship',
        paragraphs: [
          'Visa eligibility rules, minimum income or savings thresholds, processing times, permitted activities, stay durations, renewal rules, document legalisation (apostille vs embassy attestation), and permanent residency or citizenship notes can change without notice at the discretion of national governments and embassies.',
          'Always confirm final entry and long-stay requirements directly with the destination country’s official immigration portal, embassy, or consulate—or a licensed immigration lawyer—before booking travel or making relocation commitments.',
        ],
      },
      {
        id: 'healthcare-safety',
        heading: '5. Healthcare, Emergency & Safety Information',
        paragraphs: [
          'Healthcare scores, public/private hospital notes, insurance tier estimates, cash-price illustrations, emergency numbers, and travel/road safety summaries are informational snapshots—not medical advice or guarantees of personal safety or treatment availability. Always verify current government travel advisories, local emergency numbers, and insurance policy exclusions before traveling or relocating.',
        ],
      },
      {
        id: 'regulatory-change',
        heading: '6. Changes to Laws, Prices & Exchange Rates',
        paragraphs: [
          'Economic conditions, rental markets, exchange rates, and statutory regulations evolve continuously. Each country dossier displays its latest data-reviewed date; however, figures may change after that date. If you spot an outdated fact, please report it via hola@refirely.com or our in-app feedback tool.',
        ],
      },
    ],
  },
  {
    id: 'cookie-policy',
    path: '/cookie-policy',
    navLabel: 'Cookie Policy',
    category: 'legal',
    title: 'Cookie Policy',
    seoTitle: 'Cookie Policy | ReFIREly',
    seoDescription:
      'Transparent breakdown of cookies, local storage, session storage, Firebase authentication tokens, Google Analytics 4, GTM, and Google Ads tags used on ReFIREly.',
    subtitle:
      'This policy transparently lists the cookies and browser storage mechanisms actually used by ReFIREly today and explains how you can manage them in your browser.',
    lastUpdated: COMPLIANCE_BUSINESS_INFO.lastUpdated,
    summaryHighlight:
      'A dedicated on-site cookie consent banner is deferred for a future phase. Right now, analytics and advertising tags load as documented below, and you can manage or block cookies anytime through your browser settings.',
    sections: [
      {
        id: 'what-are-cookies',
        heading: '1. What Cookies & Browser Storage Are',
        paragraphs: [
          'Cookies are small text files stored by your browser when you visit a website. Modern web apps like ReFIREly also use browser localStorage and sessionStorage to remember settings, cache data locally, and keep interactive tools responsive.',
        ],
      },
      {
        id: 'essential-storage',
        heading: '2. Essential Authentication & Functional Storage',
        bullets: [
          'Firebase Authentication tokens and session state (keeps you signed in when you log in with Email/Password or Google Sign-In).',
          'localStorage preferences (e.g., selected persona/lens, UI preferences, cached workspace data for faster loading, and temporary local state).',
          'sessionStorage flags (used to prevent duplicate error/chunk reload loops and avoid firing duplicate analytics conversion events within the same session).',
        ],
        paragraphs: [
          'Blocking essential storage may prevent sign-in, saved dashboards, or interactive tools from working properly.',
        ],
      },
      {
        id: 'analytics-ads',
        heading: '3. Analytics & Advertising Tags Currently Active',
        paragraphs: [
          'Optional measurement tools are controlled through Analytics preferences in the footer.',
        ],
        bullets: [
          'Meta Pixel may use _fbp and _fbc cookies for advertising attribution after Analytics + ads consent. ReFIREly stores the choice and a duplicate event marker locally. Clear site data to remove them.',
          'Google Tag Manager (Container ID: GTM-N9HJNPS6) — manages tag delivery on the site.',
          'Google Analytics 4 (Measurement ID: G-BF5ZNE0F65) — measures page views, navigation events, and feature usage.',
          'Google Ads (Conversion ID: AW-18574633773) — measures signup conversion performance from advertising campaigns.',
        ],
      },
      {
        id: 'third-party-embeds',
        heading: '4. Other Third-Party Services',
        paragraphs: [
          'Interactive map pages load Google Maps Platform resources, and typography loads via Google Fonts. When paid Razorpay checkout is enabled in a future phase, Razorpay may set cookies or session identifiers on its own hosted checkout interface solely for payment security, fraud prevention, and transaction completion.',
        ],
      },
      {
        id: 'managing-cookies',
        heading: '5. Managing or Blocking Cookies',
        paragraphs: [
          'You can inspect, delete, or block cookies and site storage at any time through your web browser’s privacy/settings menu (for example, Chrome, Safari, Firefox, or Edge). You can also use Google’s browser opt-out controls for Google Analytics and Google Ads personalization.',
        ],
      },
      {
        id: 'updates',
        heading: '6. Policy Updates',
        paragraphs: [
          `We may update this Cookie Policy whenever our analytics, consent tools, or payment integrations change. Questions can be sent to ${COMPLIANCE_BUSINESS_INFO.supportEmail}.`,
        ],
      },
    ],
  },
  {
    id: 'methodology',
    path: '/methodology',
    navLabel: 'Data Sources & Methodology',
    category: 'company',
    title: 'Data Sources and Methodology',
    seoTitle: 'Data Sources and Methodology | ReFIREly',
    seoDescription:
      'How ReFIREly compiles country costs, exchange rates, visa requirements, healthcare/safety indicators, and FIRE projections across 209 destinations.',
    subtitle:
      'ReFIREly compiles structured destination research for retirees, FIRE planners, and remote workers. This page explains where our data comes from, how calculations work, and where estimates or review flags apply.',
    lastUpdated: COMPLIANCE_BUSINESS_INFO.lastUpdated,
    sections: [
      {
        id: 'source-categories',
        heading: '1. Types of Sources We Reference',
        bullets: [
          'Official Government & Immigration Portals: Ministries of Foreign Affairs, immigration departments, official e-Visa sites, and embassy/consulate pages for visa classes, stays, and document rules.',
          'Central Banks & Public Reference Rates: Used for exchange-rate benchmarks recorded with date checked where verified (and flagged where live verification is pending).',
          'International Health & Safety Publications: Publicly available reference reports (such as World Health Organization road safety / health publications and official government travel advisories) where cited.',
          'Official Tax & Remittance Authorities: Primary references such as India’s Income Tax Department, Reserve Bank of India (RBI), and Ministry of External Affairs (MEA) for India-specific buyer briefs.',
          'Internal Benchmarks & Community Context: Standardized budget, walkability, healthcare, and lifestyle index scores used for side-by-side comparison across 209 countries.',
        ],
        paragraphs: [],
      },
      {
        id: 'standardized-models',
        heading: '2. Standardized Estimates & Calculators',
        paragraphs: [
          'Monthly budgets, digital nomad burn estimates, housing tiers, and lifestyle/healthcare/safety scores are standardized benchmarks meant for relative comparison between countries—not quoted guarantees of your personal expenses.',
          'Our FIRE Calculator illustrates required capital using configurable Safe Withdrawal Rate (SWR) assumptions (for example, 4.0% SWR = 25× annual spending, or 3.5% SWR ≈ 28.6× annual spending), optional inflation adjustments, and currency conversions. Local conditions, healthcare needs, tax status, and housing choices can make your real budget materially higher or lower.',
        ],
      },
      {
        id: 'dates-and-flags',
        heading: '3. Data Review Dates & "Needs Human Review" Flags',
        paragraphs: [
          'Individual country dossiers carry a Last Updated / Data Reviewed date indicating when that destination’s dossier was most recently reviewed or updated inside the platform.',
          'Where a specific rule, treaty clause, or live exchange rate cannot be verified from a named official source during an update, we aim to flag it explicitly as "Needs human review" rather than inventing a figure.',
        ],
      },
      {
        id: 'limitations',
        heading: '4. Known Limitations & Corrections',
        paragraphs: [
          'Covering 209 countries means not every destination receives the same depth of real-time monitoring simultaneously. Laws, visa thresholds, tax rules, consular procedures, and costs can change between update cycles.',
          `If you notice an outdated figure, broken official link, or factual error, please report it to ${COMPLIANCE_BUSINESS_INFO.supportEmail} or through our in-app Feedback button so we can review and update the dataset.`,
        ],
      },
    ],
  },
];

export const COMPLIANCE_PAGE_BY_ID: Record<CompliancePageId, CompliancePageContent> =
  COMPLIANCE_PAGES.reduce((acc, page) => {
    acc[page.id] = page;
    return acc;
  }, {} as Record<CompliancePageId, CompliancePageContent>);

export const COMPLIANCE_PAGE_IDS: CompliancePageId[] = COMPLIANCE_PAGES.map(p => p.id);
