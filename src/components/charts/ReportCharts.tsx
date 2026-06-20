"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";

const GREEN = "#8DB336";
const COLORS = ["#8DB336", "#F1CF00", "#BAC6D3", "#70A63B", "#A5BACE", "#E0653A"];

export function BarReport({
  data,
  color = GREEN,
  money,
  multicolor,
}: {
  data: { name: string; value: number }[];
  color?: string;
  money?: boolean;
  multicolor?: boolean;
}) {
  if (!data.length)
    return <p className="py-10 text-center text-sm text-brand-text">Sin datos.</p>;
  return (
    <ResponsiveContainer width="100%" height={Math.max(220, data.length * 34)}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
        <CartesianGrid horizontal={false} stroke="#EDEEF0" />
        <XAxis
          type="number"
          tick={{ fontSize: 12, fill: "#7A7A7A" }}
          tickFormatter={(v) =>
            money ? new Intl.NumberFormat("es-CO", { notation: "compact" }).format(v) : `${v}`
          }
        />
        <YAxis
          type="category"
          dataKey="name"
          width={150}
          tick={{ fontSize: 12, fill: "#5B5B5F" }}
        />
        <Tooltip
          formatter={(v: number) =>
            money ? new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(v) : v
          }
          cursor={{ fill: "rgba(141,179,54,0.06)" }}
        />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} fill={color}>
          {multicolor
            ? data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)
            : null}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
