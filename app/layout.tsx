import type {Metadata} from 'next';
import './style.css';
export const metadata:Metadata={metadataBase:new URL('https://goalbell.vercel.app'),title:'GoalBell — Stop watching prices. Start reaching goals.',description:'Tell GoalBell what you want to afford. It checks your Solana holdings, CoinGecko prices and Jupiter conversion options.',openGraph:{title:'GoalBell',description:'Your crypto. Your goals. Your moment.',images:['/goalbell-life.webp']},icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
