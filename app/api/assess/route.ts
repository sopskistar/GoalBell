import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {walletHoldings,coinGeckoPrices,jupiterQuotes} from '@/lib/providers';
import {evaluate} from '@/lib/engine';
export const runtime='nodejs';
const requests=new Map<string,{count:number,until:number}>();
const schema=z.object({address:z.string().min(32).max(44),goal:z.object({name:z.string().min(1).max(160),targetUsd:z.number().positive().max(1e12),retainUsd:z.number().min(0).max(1e12).optional(),priority:z.number().int().min(1).max(99),eligibleMints:z.array(z.string()).optional()})});
export async function POST(req:NextRequest){try{const ip=req.headers.get('x-forwarded-for')?.split(',')[0]||'local';const current=requests.get(ip);const now=Date.now();if(current&&current.until>now&&current.count>=15)return NextResponse.json({error:'Too many checks. Please wait a few minutes.'},{status:429});requests.set(ip,current&&current.until>now?{...current,count:current.count+1}:{count:1,until:now+600000});const body=schema.parse(await req.json());const holdings=await walletHoldings(body.address);const {prices,usdcUsd}=await coinGeckoPrices(holdings.map(h=>h.mint));const quotes=await jupiterQuotes(holdings.filter(h=>prices[h.mint]));return NextResponse.json(evaluate(body.goal,body.address,holdings,prices,quotes,usdcUsd),{headers:{'cache-control':'no-store'}})}catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Assessment unavailable'},{status:e instanceof z.ZodError||e instanceof Error&&e.message.startsWith('Enter a valid')?400:503})}}
