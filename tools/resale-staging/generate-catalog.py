"""Generate a dated, isolated durable asset catalog from actual literal Shop data.
No deployed DB or live balance. Audit other purchases and bundles separately.
"""
import re, json
from decimal import Decimal
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
rules=[
 ('src/homesShop.ts','HOMES','home','price',1,False),
 ('src/homesShop.ts','STYLES','style','price',1,False),
 ('src/homesShop.ts','LUXE','luxe','price',1,True),
 ('src/homesShop.ts','FLOORS','floor','price',1,False),
 ('src/homesShop.ts','FURN','furn','price',4,True),
 ('src/homesShop.ts','FINISHES','finish','price',1,False),
 ('src/homesShop.ts','ROOFS','roof','price',1,False),
 ('src/logic.ts','DRONES','drone','price',1,False),
 ('src/logic.ts','VEHICLES','vehicle','price',1,False),
 ('src/wardrobe.ts','PIECES','boutique','usd',1,False)]
items=[]
for file,name,category,field,limit,attached in rules:
 text=(ROOT/file).read_text();start=text.index('export const '+name+':');finish=text.index('\n]',start);block=text[start:finish+2]
 for m in re.finditer(r"\{ id: '([^']+)'[^\n]*?\b"+field+r": (\d+(?:\.\d+)?)",block):
  id,price=m.groups();amount=int(Decimal(price)*100)
  if amount>0:items.append(dict(sku=category+':'+id,category=category,price_cents=amount,limit=limit,attached=attached,source=file+'#'+name))
for file,const,sku,category,attached in [('src/homesShop.ts','GLASS_WALL_PRICE','glass:wall','glass',True),('src/makeup.ts','KIT_USD','makeup:kit','makeup',False),('src/cards.ts','PACK_USD','collectible:founders-pack','collectible',False),('src/logic.ts','CHAIN_USD','starter-chain:gold','starter-chain',False)]:
 text=(ROOT/file).read_text();price=re.search(r'export const '+const+r' = (\d+(?:\.\d+)?)',text).group(1)
 items.append(dict(sku=sku,category=category,price_cents=int(Decimal(price)*100),limit=1,attached=attached,source=file+'#'+const))
items.sort(key=lambda i:i['sku'])
assert len(items)==len({i['sku'] for i in items})
out=ROOT/'tools/resale-staging'
(out/'catalog.json').write_text(json.dumps(items,indent=2)+'\n')
print(len(items),'paid durable catalog SKUs')
