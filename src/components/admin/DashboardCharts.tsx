"use client";

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/Card";
import type { DailyTotal } from "@/lib/dashboardCharts";

function formatDay(day: string) {
  const d = new Date(`${day}T00:00:00`);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

function formatRupees(value: number | string) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

export function DashboardCharts({ data }: { data: DailyTotal[] }) {
  const chartData = data.map((d) => ({ ...d, label: formatDay(d.day) }));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <h2 className="mb-4 text-sm font-bold text-slate-500">Daily Total Collections (last 14 days)</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => formatRupees(value as number)} />
              <Bar dataKey="total" name="Total" fill="#0f766e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 text-sm font-bold text-slate-500">Cash vs GPay (last 14 days)</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => formatRupees(value as number)} />
              <Legend />
              <Line type="monotone" dataKey="cash" name="Cash" stroke="#0f766e" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="gpay" name="GPay" stroke="#7c3aed" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
