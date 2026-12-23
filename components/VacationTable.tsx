'use client';

import React, { useState } from 'react';
import { VacationRecord } from '@/types/vacation';
import { getSectorColor, getCompanyColor } from '@/lib/utils';
import {
  ArrowUpDown,
  Calendar,
  AlertTriangle,
  Coins,
  Filter,
  CalendarClock,
  Sparkles,
  Palmtree,
  AlertOctagon,
} from 'lucide-react';

interface VacationTableProps {
  records: VacationRecord[];
  onSelectEmployee: (record: VacationRecord) => void;
  selectedEmpresa: string;
  onEmpresaChange: (empresa: string) => void;
  empresas: string[];
  selectedSetor: string;
  onSetorChange: (setor: string) => void;
  setores: string[];
}

type SortField = 'padrao' | 'nome' | 'empresa' | 'setor' | 'inicio' | 'dias' | 'saldo' | 'status';
type SortOrder = 'asc' | 'desc';

function isOnVacation(r: VacationRecord): boolean {
  return r.isCurrentlyOnVacation || r.status === 'em_ferias';
}

function startTime(r: VacationRecord): number {
  return r.startDateIso ? new Date(r.startDateIso).getTime() : 0;
}

function defaultGroup(r: VacationRecord): number {
  if (isOnVacation(r)) return 0;
  return r.status === 'concluido' ? 2 : 1;
}

export function VacationTable({
  records,
  onSelectEmployee,
  selectedEmpresa,
  onEmpresaChange,
  empresas,
  selectedSetor,
  onSetorChange,
  setores,
}: VacationTableProps) {
  const [sortField, setSortField] = useState<SortField>('padrao');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedRecords = [...records].sort((a, b) => {
    const pin = Number(isOnVacation(b)) - Number(isOnVacation(a));
    if (pin !== 0) return pin;

    let comparison = 0;
    if (sortField === 'padrao') {
      const ga = defaultGroup(a);
      const gb = defaultGroup(b);
      if (ga !== gb) return ga - gb;
      return ga === 2 ? startTime(b) - startTime(a) : startTime(a) - startTime(b);
    } else if (sortField === 'nome') {
      comparison = a.nome.localeCompare(b.nome);
    } else if (sortField === 'empresa') {
      comparison = a.empresa.localeCompare(b.empresa);
    } else if (sortField === 'setor') {
      comparison = a.setor.localeCompare(b.setor);
    } else if (sortField === 'inicio') {
      comparison = startTime(a) - startTime(b);
    } else if (sortField === 'dias') {
      comparison = a.dias - b.dias;
    } else if (sortField === 'saldo') {
      comparison = a.saldo - b.saldo;
    } else if (sortField === 'status') {
      comparison = a.status.localeCompare(b.status);
    }
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  if (records.length === 0) {
    return (
      <div className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-xl p-12 text-center w-full">
        <Calendar className="mx-auto h-12 w-12 text-[var(--text-muted)] mb-3 opacity-40" />
        <h3 className="text-sm font-semibold text-[var(--text-main)] mb-1 whitespace-nowrap">
          Nenhum registro encontrado
        </h3>
        <p className="text-xs text-[var(--text-muted)] whitespace-nowrap">
          Nenhum período de férias corresponde aos filtros aplicados.
        </p>
      </div>
    );
  }

  const sectorColor = getSectorColor();
  const companyColor = getCompanyColor();

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-xl shadow-2xs overflow-hidden w-full transition-all">
      <div className="overflow-x-auto overflow-y-auto max-h-[65vh] w-full">
        <table className="w-full text-left text-xs sm:text-sm border-collapse table-auto [&_th:not(:first-child)]:w-px">
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-[var(--border-app)] bg-[var(--bg-muted)] text-xs font-semibold text-[var(--text-muted)] tracking-wider">
              <th
                className="py-3 pl-4 pr-3 sm:pl-5 cursor-pointer select-none whitespace-nowrap"
                onClick={() => handleSort('nome')}
              >
                <div className="flex items-center gap-1 whitespace-nowrap">
                  <span>Colaborador</span>
                  <ArrowUpDown className="h-3 w-3 opacity-60" />
                </div>
              </th>

              <th className="px-3 py-2.5 whitespace-nowrap">
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <div
                    className="flex items-center gap-1 cursor-pointer select-none"
                    onClick={() => handleSort('empresa')}
                  >
                    <span>Empresa</span>
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </div>
                  <div className="relative inline-block" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={selectedEmpresa}
                      onChange={(e) => onEmpresaChange(e.target.value)}
                      className={`text-[11px] font-medium py-0.5 pl-1.5 pr-5 rounded border appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-zinc-400 ${
                        selectedEmpresa !== 'todos'
                          ? 'bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900 border-zinc-700 font-bold'
                          : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-app)]'
                      }`}
                      title="Filtrar por Empresa"
                    >
                      <option value="todos">Todas</option>
                      {empresas.map((emp) => (
                        <option key={emp} value={emp}>
                          {emp}
                        </option>
                      ))}
                    </select>
                    <Filter className="absolute right-1 top-1/2 -translate-y-1/2 h-2.5 w-2.5 pointer-events-none opacity-50" />
                  </div>
                </div>
              </th>

              <th className="px-3 py-2.5 whitespace-nowrap">
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <div
                    className="flex items-center gap-1 cursor-pointer select-none"
                    onClick={() => handleSort('setor')}
                  >
                    <span>Setor</span>
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </div>
                  <div className="relative inline-block" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={selectedSetor}
                      onChange={(e) => onSetorChange(e.target.value)}
                      className={`text-[11px] font-medium py-0.5 pl-1.5 pr-5 rounded border appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-zinc-400 ${
                        selectedSetor !== 'todos'
                          ? 'bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900 border-zinc-700 font-bold'
                          : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-app)]'
                      }`}
                      title="Filtrar por Setor"
                    >
                      <option value="todos">Todos</option>
                      {setores.map((set) => (
                        <option key={set} value={set}>
                          {set}
                        </option>
                      ))}
                    </select>
                    <Filter className="absolute right-1 top-1/2 -translate-y-1/2 h-2.5 w-2.5 pointer-events-none opacity-50" />
                  </div>
                </div>
              </th>

              <th className="px-3 py-3 whitespace-nowrap">
                <span>Período Aquisitivo</span>
              </th>

              <th
                className="px-3 py-3 cursor-pointer select-none whitespace-nowrap"
                onClick={() => handleSort('inicio')}
              >
                <div className="flex items-center gap-1 whitespace-nowrap">
                  <span>Período de Férias</span>
                  <ArrowUpDown className="h-3 w-3 opacity-60" />
                </div>
              </th>

              <th
                className="px-3 py-3 cursor-pointer select-none whitespace-nowrap"
                onClick={() => handleSort('dias')}
              >
                <div className="flex items-center gap-1 whitespace-nowrap">
                  <span>Dias</span>
                  <ArrowUpDown className="h-3 w-3 opacity-60" />
                </div>
              </th>

              <th className="px-3 py-3 whitespace-nowrap">
                <span>Abono</span>
              </th>

              <th className="px-3 py-3 whitespace-nowrap">
                <span>Retorno</span>
              </th>

              <th
                className="px-3 py-3 cursor-pointer select-none whitespace-nowrap"
                onClick={() => handleSort('saldo')}
              >
                <div className="flex items-center gap-1 whitespace-nowrap">
                  <span>Saldo</span>
                  <ArrowUpDown className="h-3 w-3 opacity-60" />
                </div>
              </th>

              <th
                className="py-3 pl-3 pr-4 sm:pr-5 cursor-pointer select-none whitespace-nowrap"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center gap-1 whitespace-nowrap">
                  <span>Status / Cálculo</span>
                  <ArrowUpDown className="h-3 w-3 opacity-60" />
                </div>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border-app)]">
            {sortedRecords.map((record) => {
              const isCltViolation = Boolean(record.cltViolation?.hasViolation);
              const isNextMonth = Boolean(record.isNextMonth || record.hasSubsequentMonthVacation);
              const isVacationToday = Boolean(record.isCurrentlyOnVacation);

              return (
                <tr
                  key={record.id}
                  onClick={() => onSelectEmployee(record)}
                  className={`transition-colors cursor-pointer group ${
                    isCltViolation
                      ? 'bg-rose-500/15 dark:bg-rose-950/40 hover:bg-rose-500/25 border-l-4 border-l-rose-600 dark:border-l-rose-500'
                      : isVacationToday
                      ? 'bg-emerald-500/10 dark:bg-emerald-500/15 hover:bg-emerald-500/20'
                      : isNextMonth
                      ? 'bg-amber-500/5 dark:bg-amber-500/10 hover:bg-amber-500/10'
                      : 'hover:bg-[var(--bg-muted)]/60'
                  }`}
                >
                  <td className="py-3.5 pl-4 pr-3 sm:pl-5 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          <span
                            className={`font-semibold truncate ${
                              isCltViolation
                                ? 'text-rose-950 dark:text-rose-100 font-bold'
                                : 'text-[var(--text-main)]'
                            }`}
                          >
                            {record.nome}
                          </span>
                          {isCltViolation && (
                            <span
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-600 text-white tracking-tight whitespace-nowrap shadow-xs"
                              title={record.cltViolation?.description}
                            >
                              <AlertOctagon className="h-3 w-3 shrink-0" />
                              <span>Infração CLT (Feriado)</span>
                            </span>
                          )}
                          {isVacationToday && !isCltViolation && (
                            <span
                              className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md text-[10px] font-bold bg-emerald-600 text-white dark:bg-emerald-500 tracking-tight whitespace-nowrap shadow-2xs"
                              title="Colaborador usufruindo férias hoje!"
                            >
                              <Palmtree className="h-3 w-3 shrink-0" />
                              <span>Em Férias Hoje</span>
                            </span>
                          )}
                          {record.isNextMonth && !isVacationToday && !isCltViolation && (
                            <span
                              className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md text-[10px] font-bold bg-amber-500 text-white dark:bg-amber-600 tracking-tight whitespace-nowrap shadow-2xs"
                              title={record.nextMonthAlert || 'Férias no mês seguinte! Exige cálculo e aviso prévio.'}
                            >
                              <CalendarClock className="h-3 w-3 shrink-0" />
                              <span>Mês Posterior</span>
                            </span>
                          )}
                          {record.hasSubsequentMonthVacation && !record.isNextMonth && !isCltViolation && (
                            <span
                              className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md text-[10px] font-bold bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30 whitespace-nowrap"
                              title="Possui outra saída de férias programada no mês imediatamente subsequente."
                            >
                              <Sparkles className="h-2.5 w-2.5 shrink-0" />
                              <span>Férias Seguidas</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium border ${companyColor} whitespace-nowrap`}>
                      {record.empresa}
                    </span>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium border ${sectorColor} whitespace-nowrap`}>
                      {record.setor}
                    </span>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <span className="text-xs font-mono text-[var(--text-muted)] bg-[var(--bg-muted)] px-1.5 py-0.5 rounded whitespace-nowrap">
                      {record.aquisitivo}
                    </span>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <div>
                      <div
                        className={`text-xs whitespace-nowrap ${
                          isCltViolation
                            ? 'font-bold text-rose-700 dark:text-rose-300'
                            : 'font-medium text-[var(--text-main)]'
                        }`}
                      >
                        {record.inicio} <span className="text-[var(--text-muted)]">a</span> {record.fim}
                      </div>
                      {isCltViolation ? (
                        <div className="text-[10px] text-rose-600 dark:text-rose-400 font-bold whitespace-nowrap flex items-center gap-1 mt-0.5">
                          <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
                          <span>{record.cltViolation?.description}</span>
                        </div>
                      ) : isVacationToday ? (
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold whitespace-nowrap">
                          {record.daysRemaining !== undefined ? `${record.daysRemaining}d restantes de férias` : 'Em férias'}
                        </div>
                      ) : record.isNextMonth ? (
                        <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold whitespace-nowrap">
                          Prazo: Aviso e cálculo este mês
                        </div>
                      ) : null}
                    </div>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <span className="font-semibold text-xs text-[var(--text-main)] bg-[var(--bg-muted)] px-2 py-0.5 rounded whitespace-nowrap">
                      {record.dias}d
                    </span>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    {record.abono ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border border-purple-300/60 dark:border-purple-800 text-purple-700 dark:text-purple-300 bg-purple-500/10 whitespace-nowrap">
                        <Coins className="h-3 w-3" />
                        Sim
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)] pl-2 whitespace-nowrap">Não</span>
                    )}
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <span className="text-xs text-[var(--text-main)] whitespace-nowrap">
                      {record.retorno || '-'}
                    </span>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    {record.saldo > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 bg-amber-500/10 whitespace-nowrap">
                        <AlertTriangle className="h-3 w-3" />
                        {record.saldo}d
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)] pl-2 whitespace-nowrap">0d</span>
                    )}
                  </td>

                  <td className="py-3.5 pl-3 pr-4 sm:pr-5 whitespace-nowrap">
                    <span
                      className={`inline-block text-xs font-semibold py-1 px-2.5 rounded-lg border whitespace-nowrap ${
                        record.status === 'calculo_realizado' || record.status === 'em_ferias'
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                          : record.status === 'pendente_calculo'
                          ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                          : record.status === 'programado'
                          ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                          : 'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700'
                      }`}
                      title="Status conforme a coluna STATUS da planilha"
                    >
                      {record.statusLabel || '-'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
