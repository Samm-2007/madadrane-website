"use client";

import { useEffect, useMemo, useState } from "react";

type TimeRange = "7d" | "30d" | "90d";

type DailyVisitStat = {
  date: string;
  desktop: number;
  mobile: number;
  total: number;
};

type VisitStatsResponse = {
  success: boolean;
  message?: string;
  range: TimeRange;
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

type ChartPoint = DailyVisitStat & {
  x: number;
  yBase: number;
  yMobile: number;
  yTotal: number;
};

function formatNumber(value: number): string {
  return new Intl.NumberFormat("fa-IR").format(value);
}

function formatPercent(value: number): string {
  return new Intl.NumberFormat("fa-IR", {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatShortDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("fa-IR", {
    month: "short",
    day: "numeric",
  }).format(parsed);
}

function formatDateTime(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "-";
  }
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function buildBandPath(
  points: ChartPoint[],
  upperAccessor: (point: ChartPoint) => number,
  lowerAccessor: (point: ChartPoint) => number
): string {
  if (!points.length) {
    return "";
  }

  const upperPath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${upperAccessor(point)}`)
    .join(" ");
  const lowerPath = [...points]
    .reverse()
    .map((point) => `L ${point.x} ${lowerAccessor(point)}`)
    .join(" ");
  return `${upperPath} ${lowerPath} Z`;
}

function buildLinePath(points: ChartPoint[], accessor: (point: ChartPoint) => number): string {
  if (!points.length) {
    return "";
  }

  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${accessor(point)}`)
    .join(" ");
}

export default function AdminVisitAnalytics() {
  const [timeRange, setTimeRange] = useState<TimeRange>("90d");
  const [stats, setStats] = useState<VisitStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function loadStats() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const response = await fetch(`/api/admin/visit-stats?range=${timeRange}`, {
          cache: "no-store",
        });
        const result = (await response.json()) as VisitStatsResponse;

        if (!response.ok || !result.success) {
          throw new Error(result.message ?? "دریافت آمار بازدید با خطا مواجه شد.");
        }

        if (!isCancelled) {
          setStats(result);
          setActiveIndex(null);
        }
      } catch (error) {
        if (!isCancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "دریافت آمار بازدید با خطا مواجه شد."
          );
          setStats(null);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadStats();
    return () => {
      isCancelled = true;
    };
  }, [timeRange]);

  const chart = useMemo(() => {
    const width = 900;
    const height = 280;
    const margin = { top: 16, right: 20, bottom: 36, left: 48 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const data = stats?.data ?? [];
    const maxValue = Math.max(
      1,
      ...data.map((item) => item.total)
    );

    const points: ChartPoint[] = data.map((item, index) => {
      const ratio = data.length > 1 ? index / (data.length - 1) : 0.5;
      const x = margin.left + ratio * plotWidth;
      const yBase = margin.top + plotHeight;
      const yMobile = yBase - (item.mobile / maxValue) * plotHeight;
      const yTotal = yBase - (item.total / maxValue) * plotHeight;
      return {
        ...item,
        x,
        yBase,
        yMobile,
        yTotal,
      };
    });

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
      const y = margin.top + ratio * plotHeight;
      const value = Math.round((1 - ratio) * maxValue);
      return { y, value };
    });

    const labelIndexes = Array.from(
      new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])
    ).filter((index) => index >= 0);

    return {
      width,
      height,
      margin,
      plotWidth,
      plotHeight,
      maxValue,
      points,
      yTicks,
      labelIndexes,
      mobileAreaPath: buildBandPath(points, (point) => point.yMobile, (point) => point.yBase),
      desktopAreaPath: buildBandPath(points, (point) => point.yTotal, (point) => point.yMobile),
      mobileLinePath: buildLinePath(points, (point) => point.yMobile),
      totalLinePath: buildLinePath(points, (point) => point.yTotal),
    };
  }, [stats]);

  const activePoint =
    activeIndex !== null ? chart.points[activeIndex] : chart.points[chart.points.length - 1];

  const totalInRange = stats?.summary.total ?? 0;
  const mobileShare = totalInRange > 0 ? (stats?.summary.mobile ?? 0) / totalInRange : 0;
  const desktopShare = totalInRange > 0 ? (stats?.summary.desktop ?? 0) / totalInRange : 0;

  return (
    <section className="mt-8 rounded-2xl border border-emerald-100 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-h4 font-bold text-[#0D0D26]">آمار بازدید سایت</h2>
          <p className="mt-1 text-sm text-[#0D0D26]/60">
            داده‌ها به صورت واقعی و روزانه روی سرور ذخیره می‌شوند.
          </p>
        </div>

        <select
          value={timeRange}
          onChange={(event) => setTimeRange(event.target.value as TimeRange)}
          className="rounded-xl border border-[#d9efe8] bg-white px-4 py-2 text-sm text-[#0D0D26] outline-none focus:border-emerald-500"
        >
          <option value="90d">۹۰ روز اخیر</option>
          <option value="30d">۳۰ روز اخیر</option>
          <option value="7d">۷ روز اخیر</option>
        </select>
      </div>

      {errorMessage ? (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-red-700">{errorMessage}</p>
      ) : null}

      <div className="mt-4 grid gap-3 md:grid-cols-4">
        <div className="rounded-xl border border-emerald-100 bg-[#f8fdfb] p-4">
          <p className="text-xs text-[#0D0D26]/60">بازدید در بازه</p>
          <p className="mt-1 text-xl font-bold text-[#0D0D26]">
            {formatNumber(stats?.summary.total ?? 0)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-[#f8fdfb] p-4">
          <p className="text-xs text-[#0D0D26]/60">بازدید امروز</p>
          <p className="mt-1 text-xl font-bold text-[#0D0D26]">
            {formatNumber(stats?.summary.today ?? 0)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-[#f8fdfb] p-4">
          <p className="text-xs text-[#0D0D26]/60">سهم موبایل</p>
          <p className="mt-1 text-xl font-bold text-[#0D0D26]">{formatPercent(mobileShare)}</p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-[#f8fdfb] p-4">
          <p className="text-xs text-[#0D0D26]/60">سهم دسکتاپ</p>
          <p className="mt-1 text-xl font-bold text-[#0D0D26]">{formatPercent(desktopShare)}</p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-emerald-100 bg-[#fbfefd] p-4">
        <div className="flex items-center gap-4 text-xs text-[#0D0D26]/70">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            موبایل
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-sky-500" />
            دسکتاپ
          </span>
        </div>

        {isLoading ? (
          <div className="mt-4 rounded-xl bg-white p-6 text-sm text-[#0D0D26]/60">
            در حال بارگذاری نمودار...
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <svg viewBox={`0 0 ${chart.width} ${chart.height}`} className="h-[280px] w-full min-w-[680px]">
              <defs>
                <linearGradient id="mobileGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity="0.65" />
                  <stop offset="95%" stopColor="#10b981" stopOpacity="0.08" />
                </linearGradient>
                <linearGradient id="desktopGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity="0.55" />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity="0.1" />
                </linearGradient>
              </defs>

              {chart.yTicks.map((tick) => (
                <g key={tick.y}>
                  <line
                    x1={chart.margin.left}
                    y1={tick.y}
                    x2={chart.margin.left + chart.plotWidth}
                    y2={tick.y}
                    stroke="#d1fae5"
                    strokeWidth="1"
                  />
                  <text
                    x={chart.margin.left - 10}
                    y={tick.y + 4}
                    fill="#0D0D26"
                    fillOpacity="0.5"
                    fontSize="11"
                    textAnchor="end"
                  >
                    {formatNumber(tick.value)}
                  </text>
                </g>
              ))}

              {chart.mobileAreaPath ? (
                <path d={chart.mobileAreaPath} fill="url(#mobileGradient)" stroke="none" />
              ) : null}
              {chart.desktopAreaPath ? (
                <path d={chart.desktopAreaPath} fill="url(#desktopGradient)" stroke="none" />
              ) : null}
              {chart.mobileLinePath ? (
                <path d={chart.mobileLinePath} fill="none" stroke="#10b981" strokeWidth="2" />
              ) : null}
              {chart.totalLinePath ? (
                <path d={chart.totalLinePath} fill="none" stroke="#0ea5e9" strokeWidth="2" />
              ) : null}

              {chart.points.map((point, index) => (
                <g key={point.date}>
                  <circle
                    cx={point.x}
                    cy={point.yTotal}
                    r="9"
                    fill="transparent"
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseLeave={() => setActiveIndex(null)}
                  />
                </g>
              ))}

              {chart.labelIndexes.map((index) => {
                const point = chart.points[index];
                if (!point) {
                  return null;
                }
                return (
                  <text
                    key={`${point.date}-label`}
                    x={point.x}
                    y={chart.margin.top + chart.plotHeight + 24}
                    fill="#0D0D26"
                    fillOpacity="0.6"
                    fontSize="11"
                    textAnchor="middle"
                  >
                    {formatShortDate(point.date)}
                  </text>
                );
              })}
            </svg>
          </div>
        )}

        {activePoint ? (
          <div className="mt-3 rounded-xl border border-emerald-100 bg-white p-3 text-sm text-[#0D0D26]/80">
            <span className="font-bold">{formatShortDate(activePoint.date)}</span>
            <span className="mx-2">|</span>
            <span>موبایل: {formatNumber(activePoint.mobile)}</span>
            <span className="mx-2">|</span>
            <span>دسکتاپ: {formatNumber(activePoint.desktop)}</span>
            <span className="mx-2">|</span>
            <span>کل: {formatNumber(activePoint.total)}</span>
          </div>
        ) : null}
      </div>

      <div className="mt-5 rounded-2xl border border-emerald-100 bg-[#f8fdfb] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0D0D26]">پربازدیدترین صفحات در بازه</h3>
          <span className="text-xs text-[#0D0D26]/60">
            آخرین بروزرسانی: {formatDateTime(stats?.updatedAt ?? "")}
          </span>
        </div>
        {stats?.topPaths.length ? (
          <ul className="mt-3 space-y-2">
            {stats.topPaths.map((item) => (
              <li
                key={item.path}
                className="flex items-center justify-between rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm"
                dir="ltr"
              >
                <span className="truncate">{item.path}</span>
                <span className="shrink-0 text-[#0D0D26]/70">{formatNumber(item.visits)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-lg bg-white px-3 py-2 text-sm text-[#0D0D26]/65">
            هنوز داده‌ای برای این بازه ثبت نشده است.
          </p>
        )}
      </div>
    </section>
  );
}
