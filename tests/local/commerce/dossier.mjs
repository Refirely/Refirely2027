import { jsPDF } from 'jspdf';

export const preview = [
  ['Portugal', 'Compare the Atlantic coast and inland towns. Start with your monthly budget, then shortlist two places to visit.', 'Write down one thing you need within walking distance.'],
  ['Where to start', 'Compare Lisbon, Porto and a smaller town. Try the same journey by public transport on a weekday and on Sunday.', 'Record travel time to a clinic and a grocery shop.'],
  ['Your budget', 'Separate one-time moving costs from monthly living expenses. Allow for a rental deposit and temporary housing.', 'Compare rent, utilities, insurance and travel in the same currency.'],
  ['A trial stay', 'Test a neighbourhood outside peak season. Check heating, noise and internet quality before committing to a lease.', 'Keep notes on access, comfort and transport at night.'],
  ['Next steps', 'The full demonstration adds private planning worksheets for residency, healthcare and tax preparation.', 'Bring your shortlist to a qualified adviser before making decisions.']
];
export const privateSections = [
  ['Residency worksheet', 'PT-R7 / Fictional case. Map proof of income, document expiry and appointment dates against the intended move.', 'Record which documents need translation and who confirmed it.'],
  ['Healthcare worksheet', 'PT-H3 / Fictional case. Compare the end of current coverage with the earliest confirmed start of local coverage.', 'Ask the insurer about exclusions and waiting periods in writing.'],
  ['Tax worksheet', 'PT-T2 / Fictional case. Build a travel calendar and list pension sources for a cross-border adviser.', 'Record each income currency and where tax is currently withheld.']
];

export function pdf(edition, member) {
  const doc = new jsPDF();
  const pages = edition ? [...preview, ...privateSections] : preview;
  pages.forEach(([title, body, task], i) => {
    if (i) doc.addPage();
    doc.setFillColor('#103831').rect(0,0,210,85,'F');
    doc.setFont('helvetica','bold').setFontSize(11).setTextColor('#B7E4CF')
      .text('ReFIREly    /    PORTUGAL                                         LOCAL DEMONSTRATION',18,22);
    doc.setFont('times','normal').setFontSize(33).setTextColor('#FFFFFF').text(title,18,57);
    doc.setFontSize(19).setTextColor('#103831').text(doc.splitTextToSize(body,170),18,109,{lineHeightFactor:1.4});
    doc.setFillColor('#EEF5EF').roundedRect(18,170,174,60,3,3,'F');
    doc.setFont('helvetica','bold').setFontSize(10).text('YOUR CHECKLIST',26,185);
    doc.setFont('helvetica','normal').setFontSize(14).text(doc.splitTextToSize(task,150),26,199);
    doc.setFontSize(10).text((edition || 'Free preview') + (member ? '   /   Prepared for ' + member : ''),18,262);
    doc.text('Illustrative planning material only',18,277).text((i+1)+' / '+pages.length,176,277);
  });
  return Buffer.from(doc.output('arraybuffer'));
}
