// node --import tsx tests/storefront-pricing.mjs
import assert from 'node:assert/strict';
import net from 'node:net';

// Importing the catalogue also initializes Firebase. Keep this test offline.
net.Socket.prototype.connect = function () { throw new Error('Offline test'); };
const { INITIAL_COUNTRIES } = await import('../src/data/countries.ts');
const { DEFAULT_DOSSIER_STORE_SETTINGS: defaults } = await import('../src/data/dossierCatalogDefaults.ts');
const { plannedTierPrice, resolveDossierProduct, isPromoCurrentlyActive } = await import('../src/utils/dossierCatalogService.ts');

const now = Date.UTC(2026, 0, 1);
const globalPromo = { enabled: true, discountPercent: 20, endsAt: '2026-02-01T00:00:00Z' };
const settings = { ...defaults, globalPromo };
assert.equal(isPromoCurrentlyActive({...globalPromo, endsAt:'invalid'},now), false);
assert.equal(plannedTierPrice(999,'INR',20),799);
assert.equal(plannedTierPrice(14.99,'USD',20),11.99);
for (const country of INITIAL_COUNTRIES) {
  const free = resolveDossierProduct(country,settings,undefined,now);
  assert.equal(free.accessMode,'registered_free');
  assert.equal(free.isCheckoutReady,false);
  for (const [tierId,tier] of Object.entries(defaults.pricingTiers)) {
    const override = {countryId:country.id,tierId,accessMode:'paid_premium'};
    const paid = resolveDossierProduct(country,settings,override,now);
    const expired = resolveDossierProduct(country,settings,override,Date.UTC(2026,2,1));
    assert.equal(paid.isCheckoutReady,false);
    for (const [currency,base] of Object.entries(tier.prices)) {
      assert.equal(free.prices[currency].effective,0);
      assert.equal(paid.prices[currency].effective,plannedTierPrice(base,currency,20));
      assert.equal(expired.prices[currency].effective,base);
    }
  }
}
console.log('PASS',INITIAL_COUNTRIES.length,'destinations, three tiers and currencies, free access and promo expiry');
