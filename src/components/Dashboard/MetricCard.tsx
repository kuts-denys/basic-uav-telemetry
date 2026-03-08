"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { ChartConfig } from "@/components/ui/chart";
import { Line, LineChart, YAxis } from "recharts";

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  data: any[];
  dataKey: string;
  color?: string;
}

const chartConfig = {
  value: {
    label: "Value",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

export function MetricCard({
  title,
  value,
  unit,
  data,
  dataKey,
  color = "oklch(0.6 0.118 184.704)", // default blue-ish
}: MetricCardProps) {
  // Format data for Recharts: [{ val: 1 }, { val: 2 }, ...]
  const chartData = data
    .filter((d) => d !== undefined)
    .map((d, i) => ({
      index: i,
      [dataKey]: d[dataKey],
    }));

  return (
    <Card className="overflow-hidden bg-card/50 h-85 lg:w-[48%] backdrop-blur-sm border-muted/50 transition-all hover:border-primary/50 group">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline space-x-1">
          <div className="text-2xl font-bold tracking-tight">{value}</div>
          {unit && (
            <div className="text-sm font-medium text-muted-foreground">
              {unit}
            </div>
          )}
        </div>
        <div className="h-[210px] mt-4">
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-full w-full"
          >
            <LineChart data={chartData}>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Line
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
              <YAxis domain={["auto", "auto"]} hide />
            </LineChart>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
