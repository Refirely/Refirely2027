import re
def scrub(v):
 if isinstance(v,dict):return {k:scrub(x) for k,x in v.items() if not re.search(r'Score|Rating|Index|verifiedInternet|legalStatus|incomeThreshold|interNations',k,re.I)}
 if isinstance(v,list):return [scrub(x) for x in v]
 if isinstance(v,str):
  if re.search(r'InterNations|Numbeo|internal index|/100\b|expatistan|tax.free|guaranteed|safest|ranked among|tax haven',v,re.I):return ''
  return v.replace('₨','MUR').replace('✓','Yes').replace('→','to')
 return v
for key in data:
 if key.startswith('country') and key!='country':data[key]=scrub(data[key])
n=data['countryNomadProfiles']
n['internetReliability']='Test the address at your regular meeting time. Measure upload speed on a call and repeat the test with a mobile hotspot.'
n['remoteWorkVisaName']='Confirm the permitted work arrangement'
c['lifestyle']={'trial':extra['checks'][0],'community':extra['social']}
c['language']=c['language'].split(' (')[0]
c['topCities']=[dict(name=x['name'],trial=x['text']) for x in extra['cities']]
c['pros']=[];c['cons']=[]
c['demographics']={'ageProfile':'Use the population chart later in this chapter for age groups. National ratios cannot predict individual relationships or the number of single people.'}
c['adultEntertainment']={'evening':extra['social'],'adultVenues':'For adults only. Check venue licensing and admission policies locally. Ask for the full price before ordering, including minimum spend, service and table charges. Leave if a promoter pressures you to enter or pay.','boundaries':'Consent must be voluntary and ongoing. Never assume a paid entry, a drink or a gift implies consent. Respect privacy and leave a situation if anyone appears coerced.','returnTrip':'Plan your own journey home. Record a licensed pickup point, keep a charged phone and avoid handing a bank card or passport to a stranger.'}
data['countryExpatReception']={'gettingStarted':extra['social'],'groupActivities':"Ask a local organiser about recurring meetings and whether newcomers can join. Try the same activity twice before deciding how comfortable you feel.",'language':"Prepare a short introduction in the language used at the meeting. Offer to help with a task so that the conversation has a natural starting point."}
data['countryEmergencyHelp']={'medicalHelp':extra['safety'],'call':"Give the street, town and a nearby landmark. Describe the immediate symptoms and stay on the line. Ask someone to meet the ambulance at the entrance.",'afterCare':"Record the destination hospital, treatment time and medicines used. Notify the insurer once immediate care is under way."}
for k in ['taxRegimeClassification','headlineSummary','inboundRemittanceExplanation','depositInsuranceLimit','centralBankReportingThreshold','averageMonthlyFxCostOn3000USD']:data['countryFinancesAndTaxes'].pop(k,None)
data['countryFinancesAndTaxes']={'residence':extra['tax'],'incomeRecords':'Separate state pension, private pension, investment and employment income. Record the country of payment and withholding on each statement. A transfer between your accounts alone cannot tell you how the underlying income is taxed.',**data['countryFinancesAndTaxes']}
data['countryDossierDetails']['references']=[dict(domain='Source  /  '+str(i+1),title=r['label'],url=r['url']) for i,r in enumerate(extra['refs'])]
review={}
data['countryEmergencyHelp']=json.load(open(sys.argv[1]))['countryEmergencyHelp']
for item in data['countryEmergencyHelp']['helplines']:item.pop('englishSupport',None)
c['climate']={'trial':{'brazil':'Compare heat and heavy rainfall in the actual neighbourhood. Brazil spans different climate zones, so pack for the city and season.','cyprus':'Test shade, cooling and evening ventilation in summer. Look for damp patches and ask about winter heating.','croatia':'Compare coastal winds with cold inland mornings. A summer holiday apartment may need significant winter heating.','mauritius':'Check storm warnings and flash flood exposure. Ask about safe shelter and the route home during heavy rain.','uruguay':'Consider winter winds and damp near the waterfront. Inspect windows and heating during a cool morning.'}[cid]}
h=data['countryHealthcare']
for key in ['easeVerdict','topHospitalNetworks','englishSpeakingStaff']:h['routineCare'].pop(key,None)
h['insurance']['preExistingConditionsStrategy']='List current treatment, medicines and prior diagnoses. Ask the underwriter to name any exclusion, waiting period, annual cap and excess in the offer before paying.'
h['insurance']['policyComparison']='Compare annual premiums plus the largest amount payable by you in a bad year. A lower premium may come with a larger excess or exclude treatment outside the local network.'
h['insurance']['workedExample']='For a hypothetical policy costing USD 100 each month with a USD 500 annual deductible, reserve USD 1,700 before any coinsurance or exclusions. A deductible is the part you pay before benefits begin.'
for key in ['creatorVibe','coworkingDensity','powerAndBackupStability','cafeWorkCulture']:n.pop(key,None)
n['workTrial']=extra['checks'][0]
fin=data['countryFinancesAndTaxes']
for key in ['fintechCostOn3000USD','banks','remittanceChannels']:fin.pop(key,None)
fin['transferTest']={'bankTransfer':'For the same amount and destination, ask for the final local deposit, the promised arrival date and all intermediary deductions. Compare quotes at the same time.', 'workedComparison':'Suppose two providers debit the same USD 1,000. One credits 4,900 local units, the other 4,950. The difference is 50 units per transfer or 600 over twelve transfers. This example uses an invented exchange rate.', 'firstTransfer':'Send a small payment first, verify the recipient details independently and retain the transfer receipt. Confirm any reporting obligation before moving the full balance.'}
rent=data['countryHousingAndRentals']
for key in list(rent):
 if key.startswith('avg') or key in ('highSpeedInternetUSD','areasToAvoidOrCaution'):rent.pop(key)
rent['buildingChecks']=[extra['checks'][0],'Inspect the building after dark. Test sound insulation with the windows open and closed. Locate a second exit and check access from the street.','Request a previous bill for the hottest and coolest months. Separate fixed charges from consumption and identify which items are shared with other residents.']
for v in rent['safeExpatNeighborhoods']:
 for key in list(v):
  if key.startswith('avg'):v.pop(key)
data['countryFoodAndGastronomy'].pop('costsAndHygiene',None)
cost={'single':single,'couple':pair,**dict(zip(['housingLimit','groceries','utilities','healthReserve','diningOut','otherCosts'],extra['limits'][:6]))}
aliases.update({k:human(k)+' (USD)' for k in cost})
h['insurance'].pop('visaInsuranceMandatory',None)
h.pop('headlineVerdict',None)
tr=data['countryTravelMobility']
tr['activitiesHeadline']=extra['social']
tr['domesticTransit']={'fares':extra['checks'][1],'lastMile':extra['checks'][0],'accessibility':'Check step-free access for both directions. A lift at one platform tells you little about the other end of your journey.'}
for a,story in zip(['couples','solo','soloFemale'],['Try making the journey separately. Each partner should be able to reach the clinic and return home independently.','Choose one activity near home and a second reachable by public transport. Compare the return trip after dark.','Meet a new contact in a busy public place. Keep a backup route and enough money for an independent trip home.']):
 tr[a]={'travelPlan':story,'safetyAdvice':tr[a].get('safetyAdvice',[])[:2]}
for i,v in enumerate(tr['retireeActivities']):
 for key in ['description','whyRetireesLoveIt']:v.pop(key,None)
 v['trial']=['Ask about slopes, shade, drinking water and an accessible return route before joining a walk.','Ask the organiser which sessions welcome beginners. Try one session before buying a membership.','Visit during normal opening hours and confirm whether local residents need a separate ticket.','Ask whether you can participate without speaking the language fluently. Learn a few useful phrases first.','Look at service frequency outside the high season. Price the journey for two visits a week.'][i%5]
sf=data['countrySoloFemaleTravel']
data['countrySoloFemaleTravel']={'firstTrip':extra['checks'][0],'arrivingAlone':'Arrange a daylight arrival. Request the door code through the booking platform and identify a staffed place nearby in case access fails.','rideChecklist':sf.get('rideshareSafetyHabits',[]),'walkingHome':'Walk the final block in daylight and inspect the crossing, stairs and lighting. Recheck after businesses close. Use a different route if the street becomes isolated.','afterAnIncident':'Move to a staffed place if safe to do so. Request urgent help, keep records and ask a trusted person to remain with you. A consulate can advise on local support and document replacement.'}
c['language']=extra['language']
food=data['countryFoodAndGastronomy']
food['nationalDishes']=[{'name':dish,'kitchenNotes':note} for dish,note in zip(extra['dishes'],extra['kitchen'])]
food['dietaryRestrictions']={'beforeOrdering':'Ask about cooking fat, stock, sauces and cross-contact. Show a written allergy card in the language used by the kitchen. If staff cannot confirm an ingredient, choose a simpler dish.', 'language':extra['language']}
food.pop('expatHurdles',None)
food['marketAndGroceryCulture']={'marketTest':'Compare the price per kilogram at a market and a supermarket on the same day. Add the cost of getting there and count only food you can use before it spoils.'}
rent['brokerAndFees'].pop('keyListingPortals',None)
rent['sourcesForListings']='Compare a local listing portal with an independent agent and a direct offer. Ask each for the lease dates and a full list of charges. Verify who owns the property before sending a deposit.'
food['cuisineHeadline']='A first taste of '+name
food['culinaryTraditionsOverview']='Use these meal times as a sample day. A family kitchen, a market stall and a restaurant may prepare the same dish differently.'

places=[q['name'].split(' (')[0] for q in json.load(open(sys.argv[1]))['country']['topCities']]
localTrials={
'brazil':['Compare a mainland address with an island address at the same time of day. Repeat the bridge crossing before an early appointment.','For a flat near the beach, inspect window seals for salt damage. Ask which coastal maintenance charges fall to the tenant.','Try a weekday trip from the seafront to a clinic in town. Look for a route that still works during heavy rain.'],
'cyprus':['Compare the harbour and upper town on foot. Record shade, stairs and the return bus stop.','Compare a seafront address with a street farther inland. Test the commute before choosing a building with parking fees.','Walk from the promenade to the shops you would actually use. Repeat the trip after dark to check noise and lighting.'],
'croatia':['Ask about summer exclusions before paying a deposit. Test the walk between the waterfront and a home above the old town.','Compare access through the historic centre with a home on the edge of town. Ask where a taxi can collect someone with luggage.','Time the crossing between the peninsula and the mainland. Ask which bus routes run through winter.'],
'uruguay':['Ask for a full year of rental terms including January. Compare pharmacy hours and the bus schedule outside the holiday season.','Try Pocitos and Carrasco at the same hour. Compare bus connections to your clinic and how exposed the walk is to coastal wind.','Try the route from the waterfront to a hillside street with a shopping bag. Locate the nearest year-round medical service.'],
'mauritius':['Check the walk from the coastal road to your front door after rain. Compare a beach address with a quieter inland street.','Measure the peak-hour journey to work or care. Ask the landlord how road access and water supply held up during recent storms.','Compare the cooler plateau with the coast on the same day. Look for damp, sheltered waiting areas and a backup route into Port Louis.']}[cid]
c['topCities']=[{'name':city,'fieldTest':test} for city,test in zip(places,localTrials)]
fin['paymentChoices']={'localBank':'Ask about a basic account in '+currency+', including proof of address, transfer limits and card replacement. Confirm whether a lease in your partner’s name is accepted.', 'internationalCard':'Compare the card issuer’s conversion rate with the terminal offer before accepting currency conversion. Check whether the ATM adds a separate withdrawal fee.', 'remittanceService':'Compare a bank wire and a regulated money transfer provider on the same day. Record the final amount received, transfer time and complaint procedure.','backupAccess':'Keep a second payment method and a recovery route for authentication if your home-country SIM stops working. Store recovery details separately from the phone.'}
rent['viewingLog']=[dict(name=t,visit=trial,quote='Write down the monthly rent in '+currency+', service charge, utilities, deposit and the first date you can leave without a penalty.') for t,trial in zip(places,localTrials)]
tr['weekendPlan']={'startingPoint':scenes[0]+' · '+captions[0], 'sharedInterests':scenes[4]+' · '+captions[4], 'slowerPace':'Plan a shorter alternative to a full day at '+scenes[5]+'. Note the nearest accessible entrance, shaded seat, toilets and return transport. Keep admission separate from travel costs.'}
sf=data['countrySoloFemaleTravel']
sf['taxiOrApp']=['Confirm the pickup point before leaving a staffed building. Match the registration and driver to the booking.','If the car or driver differs, stay inside and cancel. Use the provider’s reporting channel and keep the journey record.','Arrange a check-in after arriving home. If phone coverage is poor, agree on a fallback meeting place.']
sf['neighbourhoodChecks']=[dict(name=t,daytime=trial,evening='Identify a lit return route from your stop. Check for open businesses, safe crossings and a backup pickup point before a late outing.') for t,trial in zip(places,localTrials)]
data['countryDatingAndLifestyle']['firstMonth']={'meetingPeople':extra['social'],'firstInvitation':'Suggest a daytime visit to a market or café. Agree on a finish time and an independent way home. Share the meeting place with a friend.','onlineIntroductions':'Keep the first conversations on the platform. Treat an urgent investment offer, a request for a verification code or pressure to send documents as reasons to stop.','afterTheMeeting':'If contact becomes unwelcome, save the messages before blocking and reporting the account. In immediate danger call the local police on '+extra['police']+'.'}
data['countryFaqs'].extend([dict(question='What if the rental quote leaves out utilities?',answer='Request summer and winter bills. Check the meter readings and divide the past year’s total by twelve. Keep a separate cash buffer for the most expensive month.'),dict(question='How can I compare insurance offers fairly?',answer='Ask both providers to price the same age, residence, medical disclosures and deductible. Confirm direct billing with the hospital as well as with the insurer. Compare annual renewal terms.'),dict(question='What changes if I stop working remotely?',answer=extra['check']+' Recalculate your monthly plan without the desk allowance and compare the remaining costs with after-tax pension income.')])
