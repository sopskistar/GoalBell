import {MINTS,type Holding,type Price,type Quote} from './engine';
const PUBLIC_RPC='https://api.mainnet-beta.solana.com';
const heliusSetting=process.env.HELIUS_API_KEY?.trim();
const heliusKey=heliusSetting?.startsWith('https://mainnet.helius-rpc.com/')
  ? new URL(heliusSetting).searchParams.get('api-key') : heliusSetting;
const RPC=process.env.SOLANA_RPC_URL||(heliusKey?`https://mainnet.helius-rpc.com/?api-key=${encodeURIComponent(heliusKey)}`:PUBLIC_RPC);
let heliusRejected=false;
const priceCache=new Map<string,{at:number,data:{prices:Record<string,Price>,usdcUsd?:number}}>();
async function json(url:string,init?:RequestInit){const r=await fetch(url,{...init,cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw new Error(`${new URL(url).host}: HTTP ${r.status}`);return r.json()}
async function rpc(method:string,params:unknown[]){const body=JSON.stringify({jsonrpc:'2.0',id:1,method,params});const endpoint=heliusRejected?PUBLIC_RPC:RPC;let data;try{data=await json(endpoint,{method:'POST',headers:{'content-type':'application/json'},body})}catch(e){if(process.env.HELIUS_API_KEY&&!process.env.SOLANA_RPC_URL&&e instanceof Error&&/mainnet\.helius-rpc\.com: HTTP (401|403)/.test(e.message)){if(!heliusRejected)console.warn('GoalBell Helius HTTP',e.message.endsWith('401')?401:403,'using public RPC');heliusRejected=true;data=await json(PUBLIC_RPC,{method:'POST',headers:{'content-type':'application/json'},body})}else throw e}if(data.error)throw new Error(`Solana RPC: ${data.error.message}`);if(method==='getBalance' && !heliusRejected && endpoint.startsWith('https://mainnet.helius-rpc.com/') && Number.isSafeInteger(data.result?.context?.slot)){
    console.info('GoalBell Helius mainnet getBalance slot',data.result.context.slot);
  }
  return data.result}
export async function walletHoldings(address:string):Promise<Holding[]>{
  if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address))throw new Error('Enter a valid Solana public address.');
  const [bal,account,tokens,token2022]=await Promise.all([rpc('getBalance',[address,{commitment:'confirmed'}]),rpc('getAccountInfo',[address,{encoding:'base64',commitment:'confirmed'}]),rpc('getTokenAccountsByOwner',[address,{programId:'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'},{encoding:'jsonParsed',commitment:'confirmed'}]),rpc('getTokenAccountsByOwner',[address,{programId:'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'},{encoding:'jsonParsed',commitment:'confirmed'}])]);
  const sol=BigInt(bal.value), reserve=10000000n; const solTransferable=account.value?.owner==='11111111111111111111111111111111'&&!account.value?.executable;
  const holdings:Holding[]=[{mint:MINTS.SOL,symbol:'SOL',raw:String(sol),spendableRaw:String(sol>reserve?sol-reserve:0n),decimals:9,transferable:solTransferable,reason:solTransferable?'0.01 SOL reserved for network fees':'This account cannot sign a SOL transfer'}];
  for(const t of [...tokens.value,...token2022.value]){const p=t.account.data.parsed.info;const amount=p.tokenAmount;const modern=t.account.owner==='TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'; if(BigInt(amount.amount)>0n) holdings.push({mint:p.mint,symbol:p.mint===MINTS.USDC?'USDC':p.mint===MINTS.USDT?'USDT':`${p.mint.slice(0,4)}…${p.mint.slice(-4)}`,raw:amount.amount,decimals:amount.decimals,transferable:p.state!=='frozen'&&!modern,reason:p.state==='frozen'?'Frozen token account':modern?'Token-2022 transfer rules are not verified':undefined})}
  return holdings.filter(h=>BigInt(h.raw)>0n);
}
export async function coinGeckoPrices(mints:string[]):Promise<{prices:Record<string,Price>,usdcUsd?:number}> {
  const cacheKey=[...mints].sort().join(',');const cached=priceCache.get(cacheKey);if(cached&&Date.now()-cached.at<20000)return cached.data;
  const proKey=process.env.COINGECKO_API_KEY||process.env.COINGECKO_PRO_API_KEY;
  const headers:HeadersInit={};if(proKey)headers['x-cg-pro-api-key']=proKey;
  const base=proKey?'https://pro-api.coingecko.com/api/v3':'https://api.coingecko.com/api/v3';const now=new Date().toISOString();const prices:Record<string,Price>={};
  const ids=await json(`${base}/simple/price?ids=solana,usd-coin,tether&vs_currencies=usd&include_last_updated_at=true&include_24hr_change=true`,{headers});
  for(const [mint,id] of [[MINTS.SOL,'solana'],[MINTS.USDC,'usd-coin'],[MINTS.USDT,'tether']]){const p=ids[id];if(p?.usd&&Date.now()-(p.last_updated_at||0)*1000<120000)prices[mint]={usd:p.usd,at:new Date(p.last_updated_at*1000).toISOString(),id,change24h:p.usd_24h_change};}
  const unknown=mints.filter(x=>!([MINTS.SOL,MINTS.USDC,MINTS.USDT] as string[]).includes(x));
  if(unknown.length){try{const d=await json(`${base}/simple/token_price/solana?contract_addresses=${encodeURIComponent(unknown.join(','))}&vs_currencies=usd&include_last_updated_at=true&include_24hr_change=true`,{headers});for(const mint of unknown){const p=d[mint]??d[mint.toLowerCase()];if(p?.usd&&Date.now()-p.last_updated_at*1000<120000)prices[mint]={usd:p.usd,at:new Date(p.last_updated_at*1000).toISOString(),id:`solana:${mint}`,change24h:p.usd_24h_change}}}catch{}}
  const data={prices,usdcUsd:prices[MINTS.USDC]?.usd};priceCache.set(cacheKey,{at:Date.now(),data});return data;
}
export async function jupiterQuotes(holdings:Holding[]):Promise<Record<string,Quote>>{
  const out:Record<string,Quote>={};let count=0;
  for(const h of holdings){if(h.mint===MINTS.USDC||!h.transferable||BigInt(h.spendableRaw||h.raw)===0n)continue;
    if(count++&& !process.env.JUPITER_API_KEY)await new Promise(r=>setTimeout(r,2100));
    try{const url=new URL('https://api.jup.ag/swap/v2/order');url.searchParams.set('inputMint',h.mint);url.searchParams.set('outputMint',MINTS.USDC);url.searchParams.set('amount',h.spendableRaw||h.raw);url.searchParams.set('slippageBps','50');const headers:HeadersInit={};if(process.env.JUPITER_API_KEY)headers['x-api-key']=process.env.JUPITER_API_KEY;const d=await json(url.toString(),{headers});if(d.outAmount&&BigInt(d.outAmount)>0n){const min=BigInt(d.outAmount)*9950n/10000n;out[h.mint]={outRaw:d.outAmount,minOutRaw:String(min),feeBps:d.feeBps,priceImpactPct:d.priceImpactPct,router:d.router,at:new Date().toISOString()}}}catch{}}
  return out;
}
