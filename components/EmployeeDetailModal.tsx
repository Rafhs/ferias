'use client';

import React, { useEffect } from 'react';
import { VacationRecord } from '@/types/vacation';
import { getInitials, getAvatarColor, getSectorColor, getCompanyColor } from '@/lib/utils';
import { X, Calendar, Scale, CalendarClock, AlertOctagon } from 'lucide-react';

interface EmployeeDetailModalProps {
  record: VacationRecord | null;
  onClose: () => void;
}

export function EmployeeDetailModal({ record, onClose }: EmployeeDetailModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!record) return null;

  const initials = getInitials(record.nome);
  const avatarBg = getAvatarColor(record.nome);
  const sectorColor = getSectorColor();
  const companyColor = getCompanyColor();
  const isCltViolation = Boolean(record.cltViolation?.hasViolation);
  const isNextMonth = Boolean(record.isNextMonth || record.hasSubsequentMonthVacation);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative p-5 border-b border-[var(--border-app)] bg-[var(--bg-muted)]">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3 min-w-0 pr-8">
            <div
              className={`h-11 w-11 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${avatarBg} ${
                isCltViolation
                  ? 'ring-2 ring-rose-600 ring-offset-1 text-rose-700 dark:text-rose-200'
                  : isNextMonth
                  ? 'ring-2 ring-amber-500 ring-offset-1'
                  : ''
              }`}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[var(--text-main)] tracking-tight whitespace-nowrap truncate">
                  {record.nome}
                </h2>
                {isCltViolation && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white whitespace-nowrap shadow-xs">
                    <AlertOctagon className="h-3 w-3" />
                    Infração CLT
                  </span>
                )}
                {record.isNextMonth && !isCltViolation && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-white dark:bg-amber-600 whitespace-nowrap shadow-2xs">
                    <CalendarClock className="h-3 w-3" />
                    Mês Posterior
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-1 whitespace-nowrap">
                <span className={`text-xs font-semibold px-2 py-0.2 rounded border ${companyColor}`}>
                  {record.empresa}
                </span>
                <span className={`text-xs font-semibold px-2 py-0.2 rounded border ${sectorColor}`}>
                  {record.setor}
                </span>
                {record.mes && (
                  <span className="text-xs text-[var(--text-muted)] capitalize">
                    Mês: {record.mes}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {record.cltViolation?.hasViolation && (
            <div className="p-3.5 rounded-xl border border-rose-400 dark:border-rose-700/80 bg-rose-500/15 dark:bg-rose-950/50 text-rose-950 dark:text-rose-100 space-y-2">
              <div className="flex items-center gap-2 font-bold text-xs text-rose-700 dark:text-rose-300">
                <AlertOctagon className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>Infração Legal à CLT (Art. 134, § 3º)</span>
              </div>
              <p className="text-xs font-bold text-rose-800 dark:text-rose-200">
                {record.cltViolation.description}
              </p>
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-300 dark:border-rose-800 text-[11px] text-rose-900 dark:text-rose-200 space-y-1">
                <div>
                  <strong>Feriado Nacional:</strong> {record.cltViolation.holidayName} ({record.cltViolation.holidayDate})
                </div>
                <div>
                  <strong>Início Programado:</strong> {record.inicio} (
                  {record.cltViolation.daysBeforeHoliday === 0
                    ? 'coincide exatamente com o feriado'
                    : `${record.cltViolation.daysBeforeHoliday} dia(s) antes do feriado`}
                  )
                </div>
                <div>
                  <strong>Regra da CLT:</strong> Conforme o Art. 134, § 3º, é expressamente proibido iniciar férias no período de dois dias que antecede feriado ou descanso semanal remunerado.
                </div>
                <div className="font-semibold text-rose-700 dark:text-rose-300 pt-0.5">
                  Ação recomendada: Reagendar o início das férias para data permitida.
                </div>
              </div>
            </div>
          )}

          {isNextMonth && !isCltViolation && (
            <div className="p-3 rounded-xl border border-amber-300 dark:border-amber-600/70 bg-amber-500/10 text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
              <CalendarClock className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <div className="text-xs space-y-0.5">
                <div className="font-bold">
                  {record.isNextMonth
                    ? `Destaque Inteligente: Saída no Mês Posterior (${record.mes || 'próximo mês'})`
                    : 'Destaque Inteligente: Férias Fracionadas Consecutivas'}
                </div>
                <p className="text-[11px] opacity-90 leading-tight">
                  {record.isNextMonth
                    ? 'Atenção aos prazos legais da CLT: o aviso de férias deve ser emitido com 30 dias de antecedência e o pagamento antecipado liberado até 2 dias antes do início.'
                    : 'Este colaborador possui frações de férias programadas para meses consecutivos.'}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl border border-[var(--border-app)] bg-[var(--bg-card)] text-center">
              <span className="text-xs text-[var(--text-muted)] block mb-0.5 whitespace-nowrap">Dias Gozo</span>
              <span className="text-xl font-bold text-[var(--text-main)]">{record.dias}d</span>
            </div>

            <div className="p-3 rounded-xl border border-[var(--border-app)] bg-[var(--bg-card)] text-center">
              <span className="text-xs text-[var(--text-muted)] block mb-0.5 whitespace-nowrap">Abono</span>
              <span className="text-xl font-bold text-purple-600 dark:text-purple-400">
                {record.abono ? 'Sim' : 'Não'}
              </span>
            </div>

            <div className="p-3 rounded-xl border border-[var(--border-app)] bg-[var(--bg-card)] text-center">
              <span className="text-xs text-[var(--text-muted)] block mb-0.5 whitespace-nowrap">Saldo</span>
              <span className={`text-xl font-bold ${record.saldo > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--text-muted)]'}`}>
                {record.saldo}d
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-[var(--border-app)] bg-[var(--bg-card)] space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5 whitespace-nowrap">
              <Calendar className="h-3.5 w-3.5" />
              <span>Cronograma do Período</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
              <div className={`p-2 rounded border ${isCltViolation ? 'bg-rose-500/10 border-rose-400 dark:border-rose-700' : 'bg-[var(--bg-muted)] border-[var(--border-app)]'}`}>
                <span className="text-[10px] text-[var(--text-muted)] block whitespace-nowrap">Início</span>
                <span className={`font-semibold whitespace-nowrap ${isCltViolation ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--text-main)]'}`}>
                  {record.inicio}
                </span>
              </div>

              <div className="p-2 rounded bg-[var(--bg-muted)] border border-[var(--border-app)]">
                <span className="text-[10px] text-[var(--text-muted)] block whitespace-nowrap">Fim</span>
                <span className="font-semibold text-[var(--text-main)] whitespace-nowrap">{record.fim}</span>
              </div>

              <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20">
                <span className="text-[10px] text-emerald-700 dark:text-emerald-300 block whitespace-nowrap">Retorno</span>
                <span className="font-semibold text-emerald-800 dark:text-emerald-200 whitespace-nowrap">{record.retorno}</span>
              </div>
            </div>

            <div className="pt-2 text-xs text-[var(--text-muted)] flex items-center justify-between border-t border-[var(--border-app)] whitespace-nowrap">
              <span>Período Aquisitivo:</span>
              <span className="font-mono font-semibold text-[var(--text-main)]">{record.aquisitivo}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-[var(--border-app)] bg-[var(--bg-muted)] text-[var(--text-main)] text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold whitespace-nowrap">
              <Scale className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span>Conformidade Legal (CLT)</span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              As férias devem ser concedidas nos 12 meses seguintes ao período aquisitivo ({record.aquisitivo}), sob pena de dobra remuneratória (Art. 137). É proibido o início das férias nos 2 dias que antecedem feriado ou repouso semanal remunerado (Art. 134, § 3º).
            </p>
          </div>
        </div>

        <div className="p-4 border-t border-[var(--border-app)] bg-[var(--bg-muted)] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
