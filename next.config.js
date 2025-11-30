const path = require('path')
const nextConfig = {
    reactStrictMode: true,
    images: {
        domains: ['images.unsplash.com', 'localhost'],
        unoptimized: true
    },
    outputFileTracingRoot: path.join(__dirname),
    async rewrites() {
        return [
            // Giữ NextAuth routes tại Next.js (không proxy)
            // Proxy các route API khác sang backend 3005
            {
                source: '/api/:path((?!auth).*)',
                destination: 'http://localhost:3005/api/:path*'
            },
        ]
    },
    async redirects() {
        return [
            {
                source: '/',
                destination: '/login',
                permanent: false,
            },
        ]
    },
    env: {
        CUSTOM_KEY: process.env.CUSTOM_KEY,
    },
}

module.exports = nextConfig