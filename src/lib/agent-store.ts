import {createHash,timingSafeEqual} from 'node:crypto';
import {z} from 'zod';
import {walletHoldings,coinGeckoPrices,jupiterQuotes} from './providers';
import {evaluate,type Assessment,type Goal} from './engine';

export const goalSchema=z.object({name:z.string().trim().min(1).max(160),targetUsd:z.number().positive().max(1e12),retainUsd:z.number().min(0).max(1e12).optional(),priority:z.number().int().min(1).max(99),eligibleMints:z.array(z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/)).max(100).optional()});
export const savedSchema=z.object({id:z.string().uuid(),goal:goalSchema,address:z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/),active:z.boolean().default(true)});
export type AgentEvent={at:string;status:string;source:'scheduled'|'manual'|'initial';message?:string};
export type AgentNotice={id:string;at:string;accessibleUsd:number;targetUsd:number;goalName:string};
export type AgentRecord={id:string;owner:string;goal:Goal;address:string;active:boolean;assessment?:Assessment;events:AgentEvent[];notifications:AgentNotice[];lastSuccessfulCheck?:string;lastAttempt?:string;lastError?:string;createdAt:string};

const base=()=>process.env.UPSTASH_REDIS_REST_URL;
export async function redis(...args:(string|number)[]):Promise<unknown>{
  const url=base(),token=process.env.UPSTASH_REDIS_REST_TOKEN;
  if(!url||!token)throw new Error('Persistent monitoring is not configured');
  const r=await fetch(url,{method:'POST',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},body:JSON.stringify(args),cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw new Error(`Persistent storage returned HTTP ${r.status}`);
  const data=await r.json();if(data.error)throw new Error('Persistent storage rejected a command');return data.result;
}
export const ownerHash=(token:string)=>createHash('sha256').update(token).digest('hex');
export function ownerFromHeader(header:string|null){const token=header?.match(/^Bearer ([a-f0-9]{64})$/i)?.[1];return token?ownerHash(token):undefined}
export function cronAuthorized(header:string|null){const secret=process.env.CRON_SECRET;if(!secret||!header?.startsWith('Bearer '))return false;const a=Buffer.from(header.slice(7)),b=Buffer.from(secret);return a.length===b.length&&timingSafeEqual(a,b)}
export const recordKey=(id:string)=>`goalbell:v2:goal:${id}`;
export const indexKey='goalbell:v2:active-goals';
export async function getRecord(id:string):Promise<AgentRecord|undefined>{const raw=await redis('GET',recordKey(id));return typeof raw==='string'?JSON.parse(raw) as AgentRecord:undefined}
export async function putRecord(record:AgentRecord){await redis('SET',recordKey(record.id),JSON.stringify(record));if(record.active)await redis('SADD',indexKey,record.id);else await redis('SREM',indexKey,record.id)}
export async function recordsForOwner(owner:string){const ids=await redis('SMEMBERS',`goalbell:v2:owner:${owner}`) as string[]||[];const records=await Promise.all(ids.map(getRecord));return records.filter((x):x is AgentRecord=>!!x&&x.owner===owner)}
export async function registerOwnerGoal(owner:string,id:string){await redis('SADD',`goalbell:v2:owner:${owner}`,id)}
export async function assessRecord(record:AgentRecord,source:AgentEvent['source']){
  const at=new Date().toISOString();record.lastAttempt=at;
  try{
    const holdings=await walletHoldings(record.address);
    const {prices,usdcUsd}=await coinGeckoPrices(holdings.map(h=>h.mint));
    const quotes=await jupiterQuotes(holdings.filter(h=>prices[h.mint]));
    const result=evaluate(record.goal,record.address,holdings,prices,quotes,usdcUsd);
    const previous=record.assessment?.status;
    record.assessment=result;record.lastError=undefined;record.lastSuccessfulCheck=result.at;
    record.events=[{at:result.at,status:result.status,source},...record.events].slice(0,50);
    if(result.status==='achievable'&&previous!=='achievable')record.notifications=[{id:crypto.randomUUID(),at:result.at,accessibleUsd:result.accessibleUsd,targetUsd:result.goal.targetUsd,goalName:result.goal.name},...record.notifications].slice(0,50);
  }catch(e){record.lastError=e instanceof Error?e.message:'Provider check failed';record.events=[{at,status:'provider-failure',source,message:record.lastError},...record.events].slice(0,50)}
  await putRecord(record);return record;
}
