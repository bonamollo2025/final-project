/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:8000/api/v1/:path*',
      },
    ];
  },
  env: {
    NEXT_PUBLIC_API_URL: 'http://localhost:8000/api/v1',
  },
}

module.exports = nextConfig
