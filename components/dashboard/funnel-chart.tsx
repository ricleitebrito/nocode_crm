"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from "recharts"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { FunnelStage } from "@/lib/data/dashboard"
import { formatCurrency } from "@/lib/utils"

const ROW_HEIGHT = 44

function FunnelTooltip({ active, payload }: TooltipProps<number, string>) {
  const stage = payload?.[0]?.payload as FunnelStage | undefined
  if (!active || !stage) return null
  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="flex items-center gap-1.5 font-medium">
        <span
          className="size-2 rounded-full"
          style={{ backgroundColor: stage.color }}
          aria-hidden
        />
        {stage.label}
      </p>
      <p className="mt-1 tabular-nums text-muted-foreground">
        {stage.count} {stage.count === 1 ? "negócio" : "negócios"} ·{" "}
        {formatCurrency(stage.valueCents)}
      </p>
    </div>
  )
}

/** Funil de negócios por etapa (barras horizontais nas cores das etapas) com visão em tabela. */
export function FunnelChart({ data }: { data: FunnelStage[] }) {
  return (
    <Tabs defaultValue="chart">
      <TabsList className="mb-3">
        <TabsTrigger value="chart">Gráfico</TabsTrigger>
        <TabsTrigger value="table">Tabela</TabsTrigger>
      </TabsList>

      <TabsContent value="chart" className="mt-0">
        <div
          role="img"
          aria-label={`Negócios por etapa: ${data.map((s) => `${s.label}, ${s.count}`).join("; ")}.`}
          style={{ height: data.length * ROW_HEIGHT + 24 }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 0, right: 32, bottom: 0, left: 0 }}
              barCategoryGap={8}
            >
              <CartesianGrid horizontal={false} stroke="hsl(var(--border))" />
              <XAxis
                type="number"
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="label"
                width={140}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "hsl(var(--foreground))", fontSize: 12 }}
              />
              <Tooltip
                cursor={{ fill: "hsl(var(--muted))" }}
                content={<FunnelTooltip />}
                isAnimationActive={false}
              />
              <Bar dataKey="count" barSize={24} radius={[0, 4, 4, 0]} isAnimationActive={false}>
                {data.map((stage) => (
                  <Cell key={stage.stage} fill={stage.color} />
                ))}
                <LabelList
                  dataKey="count"
                  position="right"
                  className="tabular-nums"
                  style={{ fill: "hsl(var(--foreground))", fontSize: 12, fontWeight: 500 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </TabsContent>

      <TabsContent value="table" className="mt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Etapa</TableHead>
              <TableHead className="text-right">Negócios</TableHead>
              <TableHead className="text-right">Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((stage) => (
              <TableRow key={stage.stage}>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: stage.color }}
                      aria-hidden
                    />
                    {stage.label}
                  </span>
                </TableCell>
                <TableCell className="text-right tabular-nums">{stage.count}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCurrency(stage.valueCents)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TabsContent>
    </Tabs>
  )
}
