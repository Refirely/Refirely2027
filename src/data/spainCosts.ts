// Monthly spending limits in EUR. These are household choices, not quotes.
// Keep the website and document generator on one set of inputs. Evidence and
// independent INE cross-checks are in ops/spain-costs.md.
export const SPAIN_USD_PER_EUR = 1.0695; // ECB, 24 December 2026
export const spainUSD = (eur: number) => Math.round(eur * SPAIN_USD_PER_EUR);
export const spainFoodUSD = (eur: number) => Math.round(eur * SPAIN_USD_PER_EUR * 100) / 100;

const groceries = 4 * 75;
const utilities = 140;
const health = 180;
const meal = 18;
const singleOther = groceries + utilities + health + 5 * meal + 60;
const coupleOther = groceries * 1.75 + 180 + 2 * (health + 5 * meal + 60);
export const spainRent = (eurPerSquareMetre: number, bedrooms: 1 | 2) =>
  spainUSD(eurPerSquareMetre * (bedrooms === 1 ? 50 : 70));
export const spainSingle = (eurPerSquareMetre: number) =>
  spainUSD(50 * eurPerSquareMetre + singleOther);
export const spainMonthly = {
  monthlyBudgetSingleUSD: spainSingle(22),
  monthlyBudgetCoupleUSD: spainUSD(70 * 22 + coupleOther),
  rent1BedCenterUSD: spainRent(22, 1),
  rent1BedOutsideUSD: spainRent(16, 1),
  mealInexpensiveUSD: spainUSD(meal),
  utilitiesMonthlyUSD: spainUSD(utilities),
  // The chart and calculator multiply this internal coefficient by 7.5.
  groceriesIndex: spainUSD(groceries) / 7.5,
  healthcareMonthlyUSD: spainUSD(health),
};
export const spainNomad = {
  monthlyNomadBurnUSD: spainUSD(1500 + 200 + singleOther),
  furnishedShortTermRentUSD: spainUSD(1500),
  coworkingMonthlyUSD: spainUSD(200),
};
