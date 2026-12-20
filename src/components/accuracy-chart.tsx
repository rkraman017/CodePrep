"use client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type AccuracyRow = {
  name: string;
  correct: number;
  total: number;
  pct: number;
};

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: AccuracyRow }[];
}) {
  if (!active || !payload?.length) return null;
  const r = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-300/40 bg-white px-3 py-2 text-xs shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <p className="font-semibold">{r.name}</p>
      <p className="text-slate-600 dark:text-slate-400">
        {r.correct}/{r.total} ({r.pct}%)
      </p>
    </div>
  );
}

export function AccuracyChart({ rows }: { rows: AccuracyRow[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart
        data={rows}
        margin={{ top: 24, right: 8, left: 4, bottom: 8 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
        />
        <XAxis
          dataKey="name"
          tickLine={false}
          axisLine={false}
          interval={0}
          angle={-20}
          textAnchor="end"
          height={60}
          tick={{ fill: "currentColor", fontSize: 11 }}
          className="text-slate-500 dark:text-slate-400"
        />
        <YAxis
          domain={[0, 100]}
          tickFormatter={(v) => `${v}%`}
          tickLine={false}
          axisLine={false}
          width={52}
          label={{
            value: "Accuracy (%)",
            angle: -90,
            position: "insideLeft",
            style: { fill: "currentColor", fontSize: 12, textAnchor: "middle" },
          }}
          tick={{ fill: "currentColor", fontSize: 11 }}
          className="text-slate-500 dark:text-slate-400"
        />
        <Tooltip
          cursor={{ fill: "rgb(59 130 246 / 0.1)" }}
          content={<ChartTooltip />}
        />
        <Bar dataKey="pct" fill="#3b82f6" radius={[6, 6, 0, 0]}>
          <LabelList
            dataKey="pct"
            position="top"
            formatter={(v) => `${v}%`}
            style={{ fill: "currentColor", fontSize: 12 }}
            className="text-slate-600 dark:text-slate-300"
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
