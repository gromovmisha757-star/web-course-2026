/** @type {import('next').NextConfig} */
const nextConfig = {
  // Отключаем экспериментальные фичи, которые ломают кэш
  cacheComponents: false,
  experimental: {
    partialPrefetching: false
  }
};

export default nextConfig;