import "server-only";

import { createHash, createHmac, randomUUID } from "crypto";

type UploadMediaInput = {
  body: Buffer;
  extension: string;
  contentType: string;
};

type ObjectStorageConfig = {
  endpoint: URL;
  region: string;
  bucket: string;
  accessKey: string;
  secretKey: string;
  keyPrefix: string;
  publicBaseUrl: string;
  uploadAcl?: "private" | "public-read";
};

const SERVICE_NAME = "s3";

function sha256Hex(value: string | Buffer): string {
  return createHash("sha256").update(value).digest("hex");
}

function hmacSha256(key: Buffer | string, value: string): Buffer {
  return createHmac("sha256", key).update(value).digest();
}

function normalizeEndpoint(raw: string): URL {
  const value = raw.trim();
  if (!value) {
    throw new Error("OBJECT_STORAGE_ENDPOINT تنظیم نشده است.");
  }
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return new URL(value);
  }
  return new URL(`https://${value}`);
}

function normalizeBaseUrl(raw: string, bucket: string, endpoint: URL): string {
  const value = raw.trim();
  if (value) {
    return value.replace(/\/+$/, "");
  }

  const virtualHostedBase = `${endpoint.protocol}//${bucket}.${endpoint.host}`;
  return virtualHostedBase.replace(/\/+$/, "");
}

function resolveConfig(): ObjectStorageConfig {
  const endpoint = normalizeEndpoint(process.env.OBJECT_STORAGE_ENDPOINT ?? "");
  const region = (process.env.OBJECT_STORAGE_REGION ?? "ir-thr-at1").trim();
  const bucket = (process.env.OBJECT_STORAGE_BUCKET ?? "").trim();
  const accessKey = (process.env.OBJECT_STORAGE_ACCESS_KEY ?? "").trim();
  const secretKey = (process.env.OBJECT_STORAGE_SECRET_KEY ?? "").trim();
  const keyPrefix = (process.env.OBJECT_STORAGE_KEY_PREFIX ?? "madar-child").trim();
  const uploadAclRaw = (process.env.OBJECT_STORAGE_UPLOAD_ACL ?? "public-read").trim();
  const uploadAcl =
    uploadAclRaw === "private" || uploadAclRaw === "public-read"
      ? uploadAclRaw
      : undefined;
  const publicBaseUrl = normalizeBaseUrl(
    process.env.OBJECT_STORAGE_PUBLIC_BASE_URL ?? "",
    bucket,
    endpoint
  );

  if (!bucket || !accessKey || !secretKey) {
    throw new Error(
      "تنظیمات Object Storage ناقص است. متغیرهای bucket/access/secret را بررسی کنید."
    );
  }

  return {
    endpoint,
    region,
    bucket,
    accessKey,
    secretKey,
    keyPrefix: keyPrefix || "madar-child",
    publicBaseUrl,
    uploadAcl,
  };
}

function encodePath(value: string): string {
  return value
    .split("/")
    .filter((part) => part.length > 0)
    .map((part) => encodeURIComponent(part))
    .join("/");
}

function toAmzDate(now: Date): { full: string; short: string } {
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(now.getUTCDate()).padStart(2, "0");
  const hh = String(now.getUTCHours()).padStart(2, "0");
  const min = String(now.getUTCMinutes()).padStart(2, "0");
  const ss = String(now.getUTCSeconds()).padStart(2, "0");

  const short = `${yyyy}${mm}${dd}`;
  const full = `${short}T${hh}${min}${ss}Z`;
  return { full, short };
}

function deriveSigningKey(secretKey: string, date: string, region: string): Buffer {
  const kDate = hmacSha256(`AWS4${secretKey}`, date);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, SERVICE_NAME);
  return hmacSha256(kService, "aws4_request");
}

function createObjectKey(prefix: string, extension: string): string {
  const cleanPrefix = prefix.replace(/^\/+|\/+$/g, "");
  return `${cleanPrefix}/${Date.now()}-${randomUUID()}${extension}`;
}

function buildPublicUrl(baseUrl: string, key: string): string {
  const encodedKey = encodePath(key);
  return `${baseUrl}/${encodedKey}`;
}

export async function uploadMediaToObjectStorage(
  input: UploadMediaInput
): Promise<{ key: string; url: string }> {
  const config = resolveConfig();
  const key = createObjectKey(config.keyPrefix, input.extension);
  const encodedBucket = encodeURIComponent(config.bucket);
  const encodedKey = encodePath(key);
  const canonicalUri = `/${encodedBucket}/${encodedKey}`;
  const requestUrl = `${config.endpoint.origin}${canonicalUri}`;
  const payloadHash = sha256Hex(input.body);

  const now = new Date();
  const { full: amzDate, short: dateStamp } = toAmzDate(now);
  const aclHeaderLine = config.uploadAcl ? `x-amz-acl:${config.uploadAcl}\n` : "";
  const canonicalHeaders =
    `host:${config.endpoint.host}\n` +
    aclHeaderLine +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = config.uploadAcl
    ? "host;x-amz-acl;x-amz-content-sha256;x-amz-date"
    : "host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = [
    "PUT",
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${config.region}/${SERVICE_NAME}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");
  const signingKey = deriveSigningKey(config.secretKey, dateStamp, config.region);
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");
  const authorization =
    `AWS4-HMAC-SHA256 Credential=${config.accessKey}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const response = await fetch(requestUrl, {
    method: "PUT",
    headers: {
      Authorization: authorization,
      "Content-Type": input.contentType,
      ...(config.uploadAcl ? { "X-Amz-Acl": config.uploadAcl } : {}),
      "X-Amz-Content-Sha256": payloadHash,
      "X-Amz-Date": amzDate,
    },
    body: new Uint8Array(input.body),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `آپلود در Object Storage ناموفق بود. status=${response.status} body=${errorText.slice(
        0,
        300
      )}`
    );
  }

  return {
    key,
    url: buildPublicUrl(config.publicBaseUrl, key),
  };
}
