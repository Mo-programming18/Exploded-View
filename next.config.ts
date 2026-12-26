import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: { optimizePackageImports: ['@react-three/drei', 'lucide-react', 'radix-ui'] },
}

export default nextConfig
