import assert from 'node:assert/strict';
import { buildRetailerLinks } from '../src/data/affiliates.ts';
import type { CardSet, UkProduct } from '../src/types/release.ts';

const sampleUkProduct: UkProduct = {
  id: 'uk-test-pc-etb',
  kind: 'uk-product',
  name: 'Flowing Fists Pokémon Center UK ETB',
  category: 'pc-exclusive',
  setCode: 'ME07',
  releaseDate: '2027-02-06',
  rrpGbp: 56.99,
  contents: ['11 booster packs'],
  accentColor: '#8B5CF6',
};

const sampleJpSet: CardSet = {
  id: 'jp-m7a-test',
  kind: 'set',
  name: 'MEGA x MEGA Parade',
  code: 'M7a',
  region: 'JP',
  era: 'Mega Evolution',
  releaseDate: '2027-02-19',
  setType: 'high-class',
  accentColor: '#F43F5E',
};

// 1. PC Exclusive puts Pokémon Center UK first + injects eBay UK campid & Amazon UK tag
const ukLinks = buildRetailerLinks(sampleUkProduct, {
  ebayCampaignId: '5339000001',
  ebayCustomId: 'dropslate',
  amazonUkTag: 'dropslate-21',
});
assert.equal(ukLinks[0].id, 'pokemon-center-uk');
const ebayLink = ukLinks.find((l) => l.id === 'ebay-uk');
assert.ok(ebayLink?.url.includes('campid=5339000001'));
assert.ok(ebayLink?.url.includes('siteid=3'));
const amazonLink = ukLinks.find((l) => l.id === 'amazon-uk');
assert.ok(amazonLink?.url.includes('tag=dropslate-21'));

// 2. Non-EN import set surfaces eBay UK import search cleanly
const jpLinks = buildRetailerLinks(sampleJpSet, { ebayCampaignId: '5339000001' });
assert.equal(jpLinks.length, 1);
assert.equal(jpLinks[0].id, 'ebay-uk');
assert.ok(jpLinks[0].url.includes('Japanese'));

// 3. Featured shop override appears first when configured
const featuredLinks = buildRetailerLinks(sampleJpSet, {
  featuredShop: {
    name: 'Partner UK Store',
    tagline: 'Fast UK shipping',
    url: 'https://example.co.uk',
  },
});
assert.equal(featuredLinks[0].id, 'featured');
assert.equal(featuredLinks[0].url, 'https://example.co.uk');

console.log('OK: All UK & import affiliate link builder tests passed.');
