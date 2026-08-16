import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["mongodb", "bcryptjs"],
  // A stray lockfile in the home directory makes Next infer the wrong workspace
  // root, which breaks file tracing on deploy. Pin it to this project.
  outputFileTracingRoot: path.join(import.meta.dirname, "."),
};

export default nextConfig;
