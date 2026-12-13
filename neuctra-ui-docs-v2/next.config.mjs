/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  // Tailwind CSS is small; inlining removes the render-blocking stylesheet request.
  experimental: {
    inlineCss: true,
  },
};

export default nextConfig;
