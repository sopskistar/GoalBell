export const MINTS = {
  SOL: 'So11111111111111111111111111111111111111112',
  USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  USDT: 'Es9vMFrzaCERmJfrF4H2FYfDCd1oJg7sUzKMFbCmTu',
} as const;
export type Holding = { mint:string; symbol:string; raw:string; spendableRaw?:string; decimals:number; transferable:boolean; reason?:string };
export type Price = { usd:number; at:string; id:string; change24h?:number };
export type Quote = { outRaw:string; minOutRaw?:string; feeBps?:number; priceImpactPct?:string; at:string; router?:string };
export type Goal = { name:string; targetUsd:number; retainUsd?:number; priority:number; eligibleMints?:string[] };
export type AssetResult = Holding & { price?:Price; quote?:Quote; marketUsd?:number; accessibleUsdc?:number; available:boolean; reason?:string };
export type Assessment = { goal:Goal; address:string; network:'mainnet-beta'; at:string; holdings:AssetResult[]; marketUsd:number; accessibleUsdc:number; accessibleUsd:number; remainingUsd:number; marketProgress:number; accessibleProgress:number; status:'achievable'|'not-yet'|'unable-to-assess'|'needs-refresh'; explanation:string; usdcUsd?:number; overlapNote:string };
const n=(value:number)=>Number.isFinite(value)?value:0;
// Keep raw token arithmetic in bigint and round accessible USD down to cents.
const cents=(raw:bigint,decimals:number,usd:number)=>raw*BigInt(usd.toFixed(12).replace('.',''))*100n/(10n**BigInt(decimals)*1000000000000n);
const dollar=(value:bigint)=>Number(value)/100;
export function parseGoal(input:string):Partial<Goal> & { needs:string[] } {
  const amount=input.match(/(?:\$|usd\s*)([\d,]+(?:\.\d{1,2})?)/i);
  const rent=input.match(/(\d+)\s*months?\s+of\s+rent/i);
  const monthly=input.match(/(?:monthly rent|rent is|rent of)\s*(?:\$|usd\s*)?([\d,]+(?:\.\d{1,2})?)/i);
  const preserve=/original investment|initial investment|cost basis|retain|keeping/i.test(input);
  const retain=input.match(/(?:retain|keeping|original investment(?: of| is)?)\s*(?:\$|usd\s*)?([\d,]+(?:\.\d{1,2})?)/i);
  let target=amount?Number(amount[1].replaceAll(',','')):undefined;
  if(rent && monthly) target=Number(rent[1])*Number(monthly[1].replaceAll(',',''));
  const rawName=input.replace(/^notify me when (?:i can|my holdings can|i have enough(?: accessible funds)? for)\s*/i,'').replace(/^afford\s+/i,'').replace(/\s+(?:of|for)\s+(?:\$|usd\s*)[\d,.]+$/i,'').replace(/[.!]$/,'').trim();
  const name=rawName?rawName[0].toUpperCase()+rawName.slice(1):'';
  const needs:string[]=[];
  if(!target || target<=0) needs.push(rent?'monthly rent amount and currency':'target amount in USD');
  if(preserve&&!retain) needs.push('original investment amount to retain');
  return {name:name||'My goal',targetUsd:target,retainUsd:retain?Number(retain[1].replaceAll(',','')):undefined,priority:1,needs};
}
export function evaluate(goal:Goal,address:string,holdings:Holding[],prices:Record<string,Price>,quotes:Record<string,Quote>,usdcUsd?:number,at=new Date().toISOString()):Assessment {
  const now=Date.parse(at); let stale=false; let missing=false;
  const items:AssetResult[]=holdings.map(h=>{
    const price=prices[h.mint], quote=quotes[h.mint];
    const eligible=!goal.eligibleMints||goal.eligibleMints.includes(h.mint);
    const freshPrice=!!price&&now-Date.parse(price.at)<120000;
    const freshQuote=h.mint===MINTS.USDC||!!quote&&now-Date.parse(quote.at)<30000;
    if(price&&!freshPrice||quote&&!freshQuote) stale=true;
    const raw=BigInt(h.raw);
    const marketUsd=freshPrice?dollar(cents(raw,h.decimals,price.usd)):undefined;
    const accessibleRaw=h.mint===MINTS.USDC?BigInt(h.spendableRaw||h.raw):quote&&freshQuote?BigInt(quote.minOutRaw||quote.outRaw):undefined;
    const accessibleUsdc=accessibleRaw===undefined?undefined:Number(accessibleRaw)/1e6;
    const available=eligible&&h.transferable&&freshPrice&&freshQuote&&accessibleUsdc!==undefined;
    if(eligible&&h.transferable&&!available) missing=true;
    return {...h,price,quote,marketUsd:available?marketUsd:undefined,accessibleUsdc:available?accessibleUsdc:undefined,available,reason:!eligible?'Excluded by your selection':!h.transferable?h.reason||'Token cannot be transferred':!freshPrice?'CoinGecko price unavailable or stale':!freshQuote?'Jupiter route unavailable or stale':undefined};
  });
  const marketUsd=items.reduce((x,h)=>x+(h.marketUsd||0),0);
  const accessibleUsdc=items.reduce((x,h)=>x+(h.accessibleUsdc||0),0);
  const usdValid=!!usdcUsd&&usdcUsd>0&&usdcUsd<2;
  const accessibleUsd=usdValid?items.reduce((sum,h)=>sum+(h.available?dollar(cents(BigInt(h.mint===MINTS.USDC?(h.spendableRaw||h.raw):(h.quote?.minOutRaw||h.quote?.outRaw||'0')),6,usdcUsd!)):0),0):0;
  const retain=goal.retainUsd||0;
  const required=goal.targetUsd+retain;
  const remainingUsd=Math.max(0,Math.round(required*100)-Math.round(accessibleUsd*100))/100;
  let status:Assessment['status']='not-yet';
  if(!goal.targetUsd||goal.targetUsd<=0||goal.retainUsd===undefined&&/original investment/i.test(goal.name)||!usdValid||!items.length) status='unable-to-assess';
  else if(stale) status='needs-refresh';
  else if(accessibleUsd>=required&&items.some(h=>h.available)) status='achievable';
  else if(missing||!items.some(h=>h.available)) status='unable-to-assess';
  const explanation=status==='achievable'?'Current conversion estimates cover your goal and the value you chose to retain. This can change before a swap or withdrawal.':status==='not-yet'?'Current conversion estimates are below the amount your goal requires.':status==='needs-refresh'?'Market or conversion information is too old. Check again for a current assessment.':'A required price, conversion route, or amount is unavailable. GoalBell cannot give a reliable answer yet.';
  return {goal,address,network:'mainnet-beta',at,holdings:items,marketUsd:n(marketUsd),accessibleUsdc:n(accessibleUsdc),accessibleUsd:n(accessibleUsd),remainingUsd:n(remainingUsd),marketProgress:goal.targetUsd?Math.min(100,n(marketUsd/required*100)):0,accessibleProgress:goal.targetUsd?Math.min(100,n(accessibleUsd/required*100)):0,status,explanation,usdcUsd,overlapNote:'Goals are assessed independently. The same holdings may appear in more than one goal; no funds are reserved.'};
}
