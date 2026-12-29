import "server-only";

import { promises as fs } from "fs";
import path from "path";

export type VisitDevice = "desktop" | "mobile";

type VisitBucket = {
  desktop: number;
  mobile: number;
  total: number;
  paths: Record<string, number>;
};

type VisitAnalyticsStore = {
  createdAt: string;
  updatedAt: string;
  daily: Record<string, VisitBucket>;
};

export type DailyVisitStat = {
  date: string;
  desktop: number;
  mobile: number;
  total: number;
};

export type VisitStatsResult = {
  rangeDays: number;
  data: DailyVisitStat[];
  summary: {
    total: number;
    desktop: number;
    mobile: number;
    today: number;
    allTimeTotal: number;
    allTimeDesktop: number;
    allTimeMobile: number;
  };
  topPaths: Array<{ path: string; visits: number }>;
  updatedAt: string;
};

const STORE_FILE_PATH = path.join(process.cwd(), "data", "visitAnalytics.store.json");

let writeQueue: Promise<void> = Promise.resolve();

function nowIsoString(): string {
  return new Date().toISOString();
}

function getUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function toSafeInteger(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.floor(value));
}

function normalizePathname(inputPath: string): string {
  const trimmed = inputPath.trim();

  if (!trimmed) {
    return "/";
  }

  try {
    const parsedUrl = new URL(trimmed, "http://madar.local");
    const fullPath = `${parsedUrl.pathname}${parsedUrl.search}`;
    return fullPath || "/";
  } catch {
    return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  }
}

function createEmptyStore(): VisitAnalyticsStore {
  const timestamp = nowIsoString();
  return {
    createdAt: timestamp,
    updatedAt: timestamp,
    daily: {},
  };
}

function normalizeBucket(raw?: Partial<VisitBucket>): VisitBucket {
  const desktop = toSafeInteger(raw?.desktop);
  const mobile = toSafeInteger(raw?.mobile);
  const total = Math.max(toSafeInteger(raw?.total), desktop + mobile);
  const paths =
    raw?.paths && typeof raw.paths === "object"
      ? Object.fromEntries(
          Object.entries(raw.paths)
            .filter(([, value]) => typeof value === "number" && Number.isFinite(value))
            .map(([pathKey, value]) => [normalizePathname(pathKey), Math.max(0, Math.floor(value))])
        )
      : {};

  return {
    desktop,
    mobile,
    total,
    paths,
  };
}

function normalizeStore(raw: unknown): VisitAnalyticsStore {
  if (!raw || typeof raw !== "object") {
    return createEmptyStore();
  }

  const maybeStore = raw as Partial<VisitAnalyticsStore>;
  const normalizedDaily: Record<string, VisitBucket> = {};

  if (maybeStore.daily && typeof maybeStore.daily === "object") {
    for (const [dateKey, bucket] of Object.entries(maybeStore.daily)) {
      normalizedDaily[dateKey] = normalizeBucket(bucket as Partial<VisitBucket>);
    }
  }

  return {
    createdAt:
      typeof maybeStore.createdAt === "string" && maybeStore.createdAt
        ? maybeStore.createdAt
        : nowIsoString(),
    updatedAt:
      typeof maybeStore.updatedAt === "string" && maybeStore.updatedAt
        ? maybeStore.updatedAt
        : nowIsoString(),
    daily: normalizedDaily,
  };
}

async function ensureStoreFile() {
  try {
    await fs.access(STORE_FILE_PATH);
  } catch {
    await fs.mkdir(path.dirname(STORE_FILE_PATH), { recursive: true });
    await fs.writeFile(STORE_FILE_PATH, JSON.stringify(createEmptyStore(), null, 2), "utf-8");
  }
}

async function readStore(): Promise<VisitAnalyticsStore> {
  await ensureStoreFile();
  try {
    const raw = await fs.readFile(STORE_FILE_PATH, "utf-8");
    return normalizeStore(JSON.parse(raw));
  } catch {
    const resetStore = createEmptyStore();
    await fs.writeFile(STORE_FILE_PATH, JSON.stringify(resetStore, null, 2), "utf-8");
    return resetStore;
  }
}

async function writeStore(store: VisitAnalyticsStore): Promise<void> {
  await fs.writeFile(STORE_FILE_PATH, JSON.stringify(store, null, 2), "utf-8");
}

function withStoreLock<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function listRangeDateKeys(rangeDays: number): string[] {
  const count = Math.max(1, Math.floor(rangeDays));
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);

  const keys: string[] = [];

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(end);
    date.setUTCDate(end.getUTCDate() - offset);
    keys.push(getUtcDateKey(date));
  }

  return keys;
}

export async function recordVisit(input: {
  device: VisitDevice;
  path: string;
  visitedAt?: string;
}): Promise<void> {
  const safePath = normalizePathname(input.path);
  const parsedVisitedAt = input.visitedAt ? new Date(input.visitedAt) : new Date();
  const visitedAt = Number.isNaN(parsedVisitedAt.getTime()) ? new Date() : parsedVisitedAt;
  const dateKey = getUtcDateKey(visitedAt);

  await withStoreLock(async () => {
    const store = await readStore();
    const bucket = normalizeBucket(store.daily[dateKey]);
    bucket[input.device] += 1;
    bucket.total += 1;
    bucket.paths[safePath] = (bucket.paths[safePath] ?? 0) + 1;
    store.daily[dateKey] = bucket;
    store.updatedAt = nowIsoString();
    await writeStore(store);
  });
}

export async function getVisitStats(rangeDays: number): Promise<VisitStatsResult> {
  const store = await readStore();
  const dateKeys = listRangeDateKeys(rangeDays);
  const data: DailyVisitStat[] = dateKeys.map((dateKey) => {
    const bucket = normalizeBucket(store.daily[dateKey]);
    return {
      date: dateKey,
      desktop: bucket.desktop,
      mobile: bucket.mobile,
      total: bucket.total,
    };
  });

  const summary = {
    total: data.reduce((sum, item) => sum + item.total, 0),
    desktop: data.reduce((sum, item) => sum + item.desktop, 0),
    mobile: data.reduce((sum, item) => sum + item.mobile, 0),
    today: normalizeBucket(store.daily[getUtcDateKey(new Date())]).total,
    allTimeTotal: 0,
    allTimeDesktop: 0,
    allTimeMobile: 0,
  };

  const topPathCounter: Record<string, number> = {};

  for (const dateKey of dateKeys) {
    const bucket = normalizeBucket(store.daily[dateKey]);
    for (const [pathKey, visits] of Object.entries(bucket.paths)) {
      topPathCounter[pathKey] = (topPathCounter[pathKey] ?? 0) + visits;
    }
  }

  for (const bucket of Object.values(store.daily)) {
    const normalizedBucket = normalizeBucket(bucket);
    summary.allTimeTotal += normalizedBucket.total;
    summary.allTimeDesktop += normalizedBucket.desktop;
    summary.allTimeMobile += normalizedBucket.mobile;
  }

  const topPaths = Object.entries(topPathCounter)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([pathKey, visits]) => ({ path: pathKey, visits }));

  return {
    rangeDays: dateKeys.length,
    data,
    summary,
    topPaths,
    updatedAt: store.updatedAt,
  };
}
