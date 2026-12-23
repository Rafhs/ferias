'use client';

import React from 'react';
import { VacationKPIs, VacationRecord } from '@/types/vacation';
import { Building2, PieChart, Calendar, Coins, CheckCircle2 } from 'lucide-react';

interface VacationAnalyticsProps {
  kpis: VacationKPIs | null;
  records: VacationRecord[];
}

export function VacationAnalytics({ kpis, records }: VacationAnalyticsProps) {
  if (!kpis) return null;

  const total = records.length;
  const abonoPercentage = total > 0 ? Math.round((kpis.comAbono.length / total) * 100) : 0;
  const calculadosPct = total > 0 ? Math.round((kpis.calculoRealizado.length / total) * 100) : 0;
  const avgDias = total > 0 ? (kpis.totalDiasConcedidos / total).toFixed(1) : '0';

  const sortedSetores = Object.entries(kpis.porSetor).sort((a, b) => b[1] - a[1]);
  const sortedEmpresas = Object.entries(kpis.porEmpresa).sort((a, b) => b[1] - a[1]);
  const sortedMeses = Object.entries(kpis.porMes).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[var(--text-muted)] mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider whitespace-nowrap truncate">
              Status dos Cálculos
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="text-2xl font-bold text-[var(--text-main)]">{calculadosPct}%</span>
            <span className="text-xs text-[var(--text-muted)] truncate">
              ({kpis.calculoRealizado.length} de {total} calculados)
            </span>
          </div>
          <div className="mt-1 text-xs text-[var(--text-muted)] whitespace-nowrap truncate">
            {kpis.calculoPendente.length} colaboradores com cálculo pendente
          </div>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[var(--text-muted)] mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider whitespace-nowrap truncate">
              Média de Dias por Período
            </span>
            <Calendar className="h-4 w-4 text-[var(--text-muted)]" />
          </div>
          <div className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="text-2xl font-bold text-[var(--text-main)]">{avgDias}</span>
            <span className="text-xs text-[var(--text-muted)]">dias de descanso</span>
          </div>
          <div className="mt-1 text-xs text-[var(--text-muted)] whitespace-nowrap truncate">
            {kpis.totalDiasConcedidos} dias totais programados
          </div>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[var(--text-muted)] mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider whitespace-nowrap truncate">
              Abono (1/3)
            </span>
            <Coins className="h-4 w-4 text-purple-500" />
          </div>
          <div className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="text-2xl font-bold text-[var(--text-main)]">{abonoPercentage}%</span>
            <span className="text-xs text-[var(--text-muted)]">
              ({kpis.comAbono.length} de {total} optaram)
            </span>
          </div>
          <div className="mt-1 text-xs text-[var(--text-muted)] whitespace-nowrap truncate">
            Venda regular de 10 dias de férias
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--border-app)]">
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1 rounded-md bg-[var(--bg-muted)] text-[var(--text-main)] shrink-0">
                <PieChart className="h-4 w-4" />
              </div>
              <h3 className="text-xs font-bold text-[var(--text-main)] whitespace-nowrap truncate">
                Distribuição por Setor
              </h3>
            </div>
            <span className="text-xs text-[var(--text-muted)] whitespace-nowrap">
              {sortedSetores.length} setores
            </span>
          </div>

          <div className="space-y-2.5">
            {sortedSetores.map(([setor, count]) => {
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={setor} className="space-y-1">
                  <div className="flex items-center justify-between text-xs whitespace-nowrap">
                    <span className="font-semibold text-[var(--text-main)]">{setor}</span>
                    <span className="text-[var(--text-muted)]">
                      {count} {count === 1 ? 'registro' : 'registros'} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[var(--bg-muted)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-600 dark:bg-slate-400 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--border-app)]">
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1 rounded-md bg-[var(--bg-muted)] text-[var(--text-main)] shrink-0">
                <Building2 className="h-4 w-4" />
              </div>
              <h3 className="text-xs font-bold text-[var(--text-main)] whitespace-nowrap truncate">
                Distribuição por Empresa
              </h3>
            </div>
            <span className="text-xs text-[var(--text-muted)] whitespace-nowrap">
              {sortedEmpresas.length} empresas
            </span>
          </div>

          <div className="space-y-2.5">
            {sortedEmpresas.map(([empresa, count]) => {
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={empresa} className="space-y-1">
                  <div className="flex items-center justify-between text-xs whitespace-nowrap">
                    <span className="font-semibold text-[var(--text-main)]">{empresa}</span>
                    <span className="text-[var(--text-muted)]">
                      {count} {count === 1 ? 'registro' : 'registros'} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[var(--bg-muted)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-zinc-600 dark:bg-zinc-400 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-xl p-4 shadow-2xs lg:col-span-2">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--border-app)]">
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1 rounded-md bg-[var(--bg-muted)] text-[var(--text-main)] shrink-0">
                <Calendar className="h-4 w-4" />
              </div>
              <h3 className="text-xs font-bold text-[var(--text-main)] whitespace-nowrap truncate">
                Sazonalidade das Saídas por Mês
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            {sortedMeses.map(([mes, count]) => (
              <div
                key={mes}
                className="p-2.5 rounded-lg border border-[var(--border-app)] bg-[var(--bg-muted)] text-center"
              >
                <div className="text-xs font-semibold text-[var(--text-muted)] capitalize whitespace-nowrap truncate">
                  {mes}
                </div>
                <div className="text-lg font-bold text-[var(--text-main)] mt-0.5">{count}</div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  {count === 1 ? 'saída' : 'saídas'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
