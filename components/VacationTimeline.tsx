'use client';

import React, { useMemo, useState } from 'react';
import { VacationRecord } from '@/types/vacation';
import { getSectorColor, getCompanyColor } from '@/lib/utils';
import { getBrazilianHolidays } from '@/lib/cltValidation';
import { AlertCircle, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Coins, Palmtree, Users, X } from 'lucide-react';

interface VacationTimelineProps {
  records: VacationRecord[];
  onSelectEmployee: (record: VacationRecord) => void;
}

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const WEEKDAYS_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

interface Period {
  record: VacationRecord;
  start: Date;
  end: Date;
}

function heatClass(count: number): string {
  if (count <= 0) return '';
  if (count === 1) return 'bg-emerald-500/20 text-emerald-900 dark:text-emerald-100';
  if (count === 2) return 'bg-emerald-500/40 text-emerald-950 dark:text-white';
  if (count <= 4) return 'bg-emerald-600/70 text-white';
  return 'bg-emerald-700 text-white';
}

function statusClass(r: VacationRecord): string {
  if (r.status === 'calculo_realizado' || r.status === 'em_ferias')
    return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700';
  if (r.status === 'pendente_calculo')
    return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700';
  if (r.status === 'programado')
    return 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700';
  return 'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700';
}

function monthCells(year: number, month: number): Array<Date | null> {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<Date | null> = Array(first.getDay()).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  return cells;
}

export function VacationTimeline({ records, onSelectEmployee }: VacationTimelineProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const todayKey = dayKey(today);

  const periods: Period[] = useMemo(
    () =>
      records
        .filter((r) => r.startDateIso && r.endDateIso)
        .map((r) => ({
          record: r,
          start: startOfDay(new Date(r.startDateIso)),
          end: startOfDay(new Date(r.endDateIso)),
        })),
    [records]
  );

  const years = useMemo(() => {
    const set = new Set<number>([today.getFullYear()]);
    periods.forEach((p) => {
      set.add(p.start.getFullYear());
      set.add(p.end.getFullYear());
    });
    return [...set].sort((a, b) => a - b);
  }, [periods, today]);

  const [year, setYear] = useState<number>(() => today.getFullYear());
  const [month, setMonth] = useState<number>(() => today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [expandedConflictKey, setExpandedConflictKey] = useState<string | null>(null);

  const dayCounts = useMemo(() => {
    const map = new Map<string, number>();
    periods.forEach(({ start }) => {
      if (start.getFullYear() !== year) return;
      const k = dayKey(start);
      map.set(k, (map.get(k) || 0) + 1);
    });
    return map;
  }, [periods, year]);

  const holidays = useMemo(() => {
    const map = new Map<string, string>();
    getBrazilianHolidays(year).forEach((h) => map.set(dayKey(h.date), h.name));
    return map;
  }, [year]);

  const monthSummaries = useMemo(
    () =>
      MONTHS.map((_, m) => {
        const list = periods.filter((p) => p.start.getFullYear() === year && p.start.getMonth() === m);
        return { people: new Set(list.map((p) => p.record.nome.toUpperCase().trim())).size };
      }),
    [periods, year]
  );

  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);

  const monthPeriods = periods
    .filter((p) => p.start >= monthStart && p.start <= monthEnd)
    .sort((a, b) => {
      const onA = a.start <= today && a.end >= today ? 1 : 0;
      const onB = b.start <= today && b.end >= today ? 1 : 0;
      if (onA !== onB) return onB - onA;
      return a.start.getTime() - b.start.getTime();
    });

  const visiblePeriods =
    selectedDay === null
      ? monthPeriods
      : monthPeriods.filter((p) => p.start.getDate() === selectedDay);

  const conflicts: Array<{ key: string; empresa: string; sector: string; employees: VacationRecord[] }> = [];
  for (let i = 0; i < monthPeriods.length; i++) {
    for (let j = i + 1; j < monthPeriods.length; j++) {
      const a = monthPeriods[i];
      const b = monthPeriods[j];
      if (
        a.record.empresa === b.record.empresa &&
        a.record.setor === b.record.setor &&
        a.record.nome !== b.record.nome &&
        a.start <= b.end &&
        b.start <= a.end
      ) {
        const key = `${a.record.empresa}::${a.record.setor}`;
        const existing = conflicts.find((c) => c.key === key);
        if (existing) {
          [a.record, b.record].forEach((rec) => {
            if (!existing.employees.some((e) => e.id === rec.id)) existing.employees.push(rec);
          });
        } else {
          conflicts.push({
            key,
            empresa: a.record.empresa,
            sector: a.record.setor,
            employees: [a.record, b.record],
          });
        }
      }
    }
  }

  const selectMonth = (m: number) => {
    setMonth(m);
    setSelectedDay(null);
    setExpandedConflictKey(null);
  };

  const changeYear = (delta: number) => {
    setYear((y) => y + delta);
    setSelectedDay(null);
    setExpandedConflictKey(null);
  };

  const companyColor = getCompanyColor();
  const sectorColor = getSectorColor();

  return (
    <div className="space-y-4">
      <div className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-xl p-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-[var(--bg-muted)] text-[var(--text-main)]">
              <CalendarDays className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-main)]">Calendário de Férias</h3>
              <p className="text-[11px] text-[var(--text-muted)]">Selecione um mês para ver quem inicia as férias nele</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <span>Inícios/dia:</span>
              {[1, 2, 3, 5].map((n) => (
                <span key={n} className={`h-4 min-w-4 px-1 rounded text-[10px] font-semibold flex items-center justify-center ${heatClass(n)}`}>
                  {n === 3 ? '3-4' : n === 5 ? '5+' : n}
                </span>
              ))}
            </div>

            <div className="flex items-center rounded-lg border border-[var(--border-app)] bg-[var(--bg-muted)]">
              <button
                type="button"
                onClick={() => changeYear(-1)}
                disabled={year <= years[0]}
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] disabled:opacity-30 cursor-pointer disabled:cursor-default"
                title="Ano anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 text-sm font-bold text-[var(--text-main)] tabular-nums">{year}</span>
              <button
                type="button"
                onClick={() => changeYear(1)}
                disabled={year >= years[years.length - 1]}
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] disabled:opacity-30 cursor-pointer disabled:cursor-default"
                title="Próximo ano"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {MONTHS.map((name, m) => {
            const isSelected = m === month;
            const isCurrent = year === today.getFullYear() && m === today.getMonth();
            const { people } = monthSummaries[m];
            return (
              <button
                type="button"
                key={name}
                onClick={() => selectMonth(m)}
                className={`text-left rounded-lg border p-2.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-emerald-600 ring-2 ring-emerald-500/40 bg-emerald-500/5'
                    : 'border-[var(--border-app)] hover:border-[var(--text-muted)] bg-[var(--bg-card)]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-bold ${isSelected ? 'text-emerald-700 dark:text-emerald-300' : 'text-[var(--text-main)]'}`}>
                    {name}
                    {isCurrent && <span className="ml-1 text-[9px] font-semibold uppercase text-blue-700 dark:text-blue-300">• atual</span>}
                  </span>
                  <span
                    className={`inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 rounded ${
                      people > 0 ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200' : 'text-[var(--text-muted)]'
                    }`}
                    title={`${people} colaborador(es) iniciando férias no mês`}
                  >
                    <Users className="h-2.5 w-2.5" />
                    {people}
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-px text-center">
                  {WEEKDAYS_SHORT.map((w, i) => (
                    <span key={i} className="text-[8px] font-semibold text-[var(--text-muted)]">{w}</span>
                  ))}
                  {monthCells(year, m).map((d, i) => {
                    if (!d) return <span key={i} />;
                    const k = dayKey(d);
                    const count = dayCounts.get(k) || 0;
                    const isToday = k === todayKey;
                    const holiday = holidays.get(k);
                    return (
                      <span
                        key={i}
                        title={`${d.toLocaleDateString('pt-BR')}${count ? ` — ${count} iniciando férias` : ''}${holiday ? ` — ${holiday}` : ''}`}
                        className={`text-[9px] leading-4 rounded-sm tabular-nums ${
                          count ? heatClass(count) : holiday ? 'text-rose-600 font-bold' : 'text-[var(--text-muted)]'
                        } ${isToday ? 'ring-1 ring-blue-600' : ''}`}
                      >
                        {d.getDate()}
                      </span>
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-xl p-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--border-app)]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => (month === 0 ? (setYear(year - 1), selectMonth(11)) : selectMonth(month - 1))}
              className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-muted)] cursor-pointer"
              title="Mês anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h3 className="text-base font-bold text-[var(--text-main)] min-w-[150px] text-center">
              {MONTHS[month]} de {year}
            </h3>
            <button
              type="button"
              onClick={() => (month === 11 ? (setYear(year + 1), selectMonth(0)) : selectMonth(month + 1))}
              className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-muted)] cursor-pointer"
              title="Próximo mês"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            <strong className="text-[var(--text-main)]">{new Set(monthPeriods.map((p) => p.record.nome)).size}</strong>{' '}
            colaborador(es) iniciando férias neste mês
          </span>
        </div>

        {conflicts.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-1.5 mb-2 text-xs font-bold text-indigo-800 dark:text-indigo-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>Férias simultâneas no mesmo setor</span>
              <span className="text-[11px] font-normal text-[var(--text-muted)]">· clique no card para ver as pessoas</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 items-start">
              {conflicts.map((c) => {
                const isOpen = expandedConflictKey === c.key;
                return (
                  <div
                    key={c.key}
                    className={`rounded-lg border transition-colors ${
                      isOpen
                        ? 'border-indigo-500 dark:border-indigo-500 bg-indigo-500/15 dark:bg-indigo-500/20'
                        : 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-500/10 dark:bg-indigo-500/15 hover:bg-indigo-500/15 dark:hover:bg-indigo-500/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedConflictKey(isOpen ? null : c.key)}
                      className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-indigo-950 dark:text-indigo-100 truncate">
                          {c.empresa}
                        </div>
                        <div className="text-[11px] text-indigo-800 dark:text-indigo-300 truncate">
                          Setor {c.sector}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-600/15 dark:bg-indigo-400/20 text-indigo-900 dark:text-indigo-100">
                          {c.employees.length} pessoas
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 text-indigo-700 dark:text-indigo-300 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {isOpen && (
                      <ul className="px-3 pb-2.5 pt-1.5 border-t border-indigo-300/60 dark:border-indigo-700/60 space-y-1">
                        {c.employees.map((emp) => (
                          <li key={emp.id}>
                            <button
                              type="button"
                              onClick={() => onSelectEmployee(emp)}
                              className="w-full text-left flex items-center justify-between gap-2 py-0.5 px-1.5 -mx-1.5 rounded hover:bg-indigo-500/15 dark:hover:bg-indigo-400/15 transition-colors cursor-pointer"
                            >
                              <span className="text-[11px] font-semibold text-indigo-950 dark:text-indigo-100 truncate">
                                {emp.nome}
                              </span>
                              <span className="text-[10px] text-indigo-800 dark:text-indigo-300 tabular-nums shrink-0">
                                {emp.inicio} a {emp.fim}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-5">
          <div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((w) => (
                <span key={w} className="text-[11px] font-semibold text-[var(--text-muted)] pb-1">{w}</span>
              ))}
              {monthCells(year, month).map((d, i) => {
                if (!d) return <span key={i} />;
                const k = dayKey(d);
                const count = dayCounts.get(k) || 0;
                const holiday = holidays.get(k);
                const isToday = k === todayKey;
                const isSel = selectedDay === d.getDate();
                return (
                  <button
                    type="button"
                    key={i}
                    onClick={() => setSelectedDay(isSel ? null : d.getDate())}
                    title={`${d.toLocaleDateString('pt-BR')}${holiday ? ` — ${holiday}` : ''}${count ? ` — ${count} iniciando férias` : ''}`}
                    className={`relative h-10 rounded-md border text-xs font-semibold flex flex-col items-center justify-center cursor-pointer transition-colors ${
                      count ? heatClass(count) : 'text-[var(--text-main)] hover:bg-[var(--bg-muted)]'
                    } ${isSel ? 'border-blue-600 ring-2 ring-blue-500/40' : isToday ? 'border-blue-600' : 'border-transparent'}`}
                  >
                    <span className={holiday && !count ? 'text-rose-600' : ''}>{d.getDate()}</span>
                    {count > 0 && <span className="text-[9px] font-medium leading-none opacity-90">{count}p</span>}
                    {holiday && <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-rose-500" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] text-[var(--text-muted)] flex items-center gap-3 flex-wrap">
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Feriado</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm border border-blue-600" /> Hoje</span>
              <span>Clique em um dia para filtrar</span>
            </p>
          </div>

          <div className="min-w-0">
            {selectedDay !== null && (
              <div className="mb-3 flex items-center gap-2 text-xs">
                <span className="text-[var(--text-muted)]">
                  Iniciando férias em <strong className="text-[var(--text-main)]">{String(selectedDay).padStart(2, '0')}/{String(month + 1).padStart(2, '0')}/{year}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedDay(null)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--border-app)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                >
                  <X className="h-3 w-3" /> Ver mês inteiro
                </button>
              </div>
            )}

            {visiblePeriods.length === 0 ? (
              <div className="py-10 text-center text-sm text-[var(--text-muted)]">
                Nenhum colaborador iniciando férias {selectedDay !== null ? 'neste dia' : 'neste mês'}.
              </div>
            ) : (
              <ul className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {visiblePeriods.map(({ record: r, start, end }) => {
                  const onVacation = start <= today && end >= today;
                  return (
                    <li
                      key={r.id}
                      onClick={() => onSelectEmployee(r)}
                      title={`Retorno: ${r.retorno}`}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        onVacation
                          ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-500/10 hover:bg-emerald-500/15'
                          : 'border-[var(--border-app)] hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="text-sm font-semibold text-[var(--text-main)]">{r.nome}</span>
                          {onVacation && (
                            <span className="inline-flex items-center gap-1 px-1.5 rounded text-[10px] font-bold bg-emerald-600 text-white">
                              <Palmtree className="h-3 w-3" /> Em gozo
                            </span>
                          )}
                          <span className={`text-[10px] font-medium px-1.5 rounded border ${companyColor}`}>{r.empresa}</span>
                          <span className={`text-[10px] font-medium px-1.5 rounded border ${sectorColor}`}>{r.setor}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="font-semibold text-[var(--text-main)] tabular-nums">{r.inicio} a {r.fim}</span>
                          <span className="bg-[var(--bg-muted)] px-1.5 rounded font-semibold text-[var(--text-main)]">{r.dias}d</span>
                          {r.abono && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 rounded text-[10px] font-semibold text-purple-700 dark:text-purple-300 bg-purple-500/10">
                              <Coins className="h-3 w-3" /> Abono
                            </span>
                          )}
                          <span className={`px-1.5 rounded border text-[10px] font-semibold ${statusClass(r)}`}>{r.statusLabel}</span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
