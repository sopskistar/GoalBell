import type { NextConfig } from 'next';
// TypeScript is checked separately with `tsc --noEmit` because Next 16.5 fails to parse its --showConfig output in this Node 26 environment.
const nextConfig: NextConfig = { turbopack: { root: process.cwd() }, typescript: { ignoreBuildErrors: true } };
export default nextConfig;
