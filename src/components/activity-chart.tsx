"use client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartPoint } from "@/types";

export function ActivityChart({ data }: { data: ChartPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
        />
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "currentColor", fontSize: 12 }}
          className="text-slate-500 dark:text-slate-400"
        />
        <YAxis
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "currentColor", fontSize: 12 }}
          className="text-slate-500 dark:text-slate-400"
        />
        <Tooltip
          cursor={{ fill: "rgb(99 102 241 / 0.1)" }}
          contentStyle={{
            borderRadius: "12px",
            border: "1px solid rgb(148 163 184 / 0.25)",
            backgroundColor: "light-dark(#ffffff, #0f172a)",
            color: "light-dark(#0f172a, #f8fafc)",
          }}
        />
        <Bar dataKey="questions" fill="#6366f1" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
