import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Product and category photos uploaded through the admin live in Cloudinary.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
};

export default nextConfig;
