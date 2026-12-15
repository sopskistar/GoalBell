import {NextResponse} from 'next/server';
import {coinGeckoPrices} from '@/lib/providers';
import {MINTS} from '@/lib/engine';
export async function GET(){try{return NextResponse.json(await coinGeckoPrices([MINTS.SOL,MINTS.USDC,MINTS.USDT]),{headers:{'cache-control':'no-store'}})}catch{return NextResponse.json({error:'Market prices unavailable'},{status:503})}}
