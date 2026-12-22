// Representative existing game items and their unchanged in-game prices.
// The isolated test server validates and independently prices these exact SKUs.
// Ownership in this catalog is not transferable, redeemable or a live-city entitlement.
export const STUDIO_TEST_CATALOG = [
 {sku:'boutique:run-abaya-emerald',label:'Emerald couture abaya',cost:480},
 {sku:'boutique:watch-gold',label:'Gold watch',cost:540},
 {sku:'realty:duplex',label:'Garden duplex',cost:9500},
] as const
export type TestCatalogSku=typeof STUDIO_TEST_CATALOG[number]['sku']
export function testCatalogItem(sku:string){const item=STUDIO_TEST_CATALOG.find(x=>x.sku===sku);if(!item)throw Error('Unknown test catalog item');return item}
export type TestPurchase={sku:TestCatalogSku;cost:number;already:boolean;balance:number}
