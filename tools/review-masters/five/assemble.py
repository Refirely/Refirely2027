from pathlib import Path as P
s=P('../../tenwork/tools/atlas-review.py').read_text().replace("src/data/sixReviews.json","../ref/src/data/fiveEditions.json").replace("'PRIVATE REVIEW'","'ReFIREly'").replace('Private editorial draft. USD spending scenarios only. Verify prices, entry rules, tax and insurance before acting.','Worked examples in US dollars. These are personal spending limits, not quoted prices or visa income requirements.').replace('Monthly estimate','Planning limit').replace('These examples use the country budget for one adult.','These examples use a personal spending limit for one adult.').replace("'Compare individual prices with local quotes before signing a lease.'","'Personal allowances only. Replace them with local quotes before signing a lease.'")
s=s.replace('def build(entries):',P('extras.py').read_text().replace(" start(10,'Beyond", "def away():\n start(10,'Beyond")+'\n'+P('clean.py').read_text()+'\ndef build(entries):')
s=s.replace(" section(3,", " case()\n section(3,").replace('illustration(194,i)',"scene({7:1,9:2,10:3,11:4}[i]) if i!=8 else illustration(194,i)").replace("  if i==10:article","  if i==10:away()\n  if i==10:article").replace(' section(12,',' social()\n section(12,')
s=s[:s.index(" article(12,'Checks")] + """ article(12,'The decision to move',pairs(firstWeek=extra['checks'][0],monthOne=extra['social'],beforeSigning='Put a deposit, the first payment and an emergency return trip on separate lines. A plan that balances each month can still run short before the first pension or salary payment arrives.'))
""" +s[s.index(' for i in range(5):form'):]
s=s.replace(' b.save();return toc',""" article(14,'How to read the evidence',pairs(budget='The worked plans set spending caps. The couple example adds USD 200 for rent, 70% more for food, USD 40 for services, double the health and restaurant allowances and USD 120 for other costs. The remote plan replaces rent with a furnished allowance and adds workspace.',population='World Bank, World Development Indicators, 2024. ReFIREly combined national sex shares with age shares for each sex, then divided the estimated number of women by the estimated number of men and multiplied by 100. Rounded to one decimal. CC BY 4.0.',transport='The ticket examples multiply one fare by 16 and 40. Passes, eligibility rules and changes to timetables can alter the outcome.',scope='UK travel advice informs medical and safety guidance. Its passport rules apply to British travellers. Obtain the rules for your nationality, work and tax residence separately.',credits='ReFIREly illustrations created with generative AI. Flag artwork from Flagpedia. Contains public sector information licensed under the Open Government Licence v3.0. Font and source notices are attached to the PDF.'))
 b.save();return toc""")
s=s.replace("src=Path('tools/portugal-atlas.py').read_text()", """src=Path('tools/portugal-atlas.py').read_text().replace('Five fillable worksheets','Six fillable worksheets').replace('5 fillable worksheets','6 fillable worksheets')""")
s=s.replace(" if extra:article(4,'How to test"," if False:article(4,'How to test")
s=s.replace("exec(layout[:", """layout=layout.replace("s['tip']", "s['tip'].replace('chapter 19C','chapter 14')")
exec(layout[:""")
P('render.py').write_text(s)
s=s.replace('def build(entries):', """def add_guides(ch):
 for group in extra['fieldGuide']:
  if group['chapter']==ch:
   article(ch,group['title'],[(v['title'],[v['text']]) for v in group['cards']],name+'    /    Practical planning')
def build(entries):""")
for anchor,idx in [(" section(3,",2),(" special('Retirement and FIRE'",3),(" special('Working remotely'",4),(" for i,k,title,desc in [(6,",5)]:
 assert anchor in s
 s=s.replace(anchor,f" add_guides({idx})\n"+anchor,1)
s=s.replace("\n social()\n section(12,", "\n  add_guides(i)\n social()\n section(12,")
P('render.py').write_text(s)
