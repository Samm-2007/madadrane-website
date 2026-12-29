import type { NextConfig } from "next";

function getObjectStorageHostname() {
  const endpoint = process.env.OBJECT_STORAGE_ENDPOINT?.trim();

  if (!endpoint) {
    return "s3.ir-thr-at1.arvanstorage.ir";
  }

  if (endpoint.startsWith("http://") || endpoint.startsWith("https://")) {
    return new URL(endpoint).hostname;
  }

  return endpoint.replace(/^\/+|\/+$/g, "");
}

function getObjectStorageBucketHostname() {
  const bucket = process.env.OBJECT_STORAGE_BUCKET?.trim();
  if (!bucket) {
    return "avani.s3.ir-thr-at1.arvanstorage.ir";
  }
  return `${bucket}.${getObjectStorageHostname()}`;
}

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: getObjectStorageHostname(),
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: getObjectStorageBucketHostname(),
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: getObjectStorageHostname(),
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: getObjectStorageBucketHostname(),
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
