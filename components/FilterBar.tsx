'use client';

import React from 'react';
import { Search, X, LayoutList, CalendarRange, PieChart } from 'lucide-react';

export type ViewMode = 'table' | 'timeline' | 'analytics';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedEmpresa: string;
  onEmpresaChange: (val: string) => void;
  selectedSetor: string;
  onSetorChange: (val: string) => void;
  selectedStatus: string;
  onStatusChange: (val: string) => void;
  empresas: string[];
  setores: string[];
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onResetFilters: () => void;
  filteredCount: number;
  totalCount: number;
}

export function FilterBar({
  searchTerm,
  onSearchChange,
  selectedEmpresa,
  onEmpresaChange,
  selectedSetor,
  onSetorChange,
  selectedStatus,
  onStatusChange,
  empresas,
  setores,
  viewMode,
  onViewModeChange,
  onResetFilters,
  filteredCount,
  totalCount,
}: FilterBarProps) {
  const hasActiveFilters =
    searchTerm !== '' ||
    selectedEmpresa !== 'todos' ||
    selectedSetor !== 'todos' ||
    selectedStatus !== 'todos';

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-app)] rounded-xl p-3.5 shadow-2xs space-y-3">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por colaborador..."
            className="w-full pl-8.5 pr-8 py-1.5 text-xs sm:text-sm rounded-lg border border-[var(--border-app)] bg-[var(--bg-muted)] text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[130px] flex-1 sm:flex-initial">
            <select
              value={selectedEmpresa}
              onChange={(e) => onEmpresaChange(e.target.value)}
              className="w-full py-1.5 pl-2.5 pr-7 text-xs rounded-lg border border-[var(--border-app)] bg-[var(--bg-card)] text-[var(--text-main)] focus:outline-none focus:ring-1 focus:ring-zinc-400 cursor-pointer whitespace-nowrap"
            >
              <option value="todos">Todas Empresas</option>
              {empresas.map((emp) => (
                <option key={emp} value={emp}>
                  {emp}
                </option>
              ))}
            </select>
          </div>

          <div className="relative min-w-[130px] flex-1 sm:flex-initial">
            <select
              value={selectedSetor}
              onChange={(e) => onSetorChange(e.target.value)}
              className="w-full py-1.5 pl-2.5 pr-7 text-xs rounded-lg border border-[var(--border-app)] bg-[var(--bg-card)] text-[var(--text-main)] focus:outline-none focus:ring-1 focus:ring-zinc-400 cursor-pointer whitespace-nowrap"
            >
              <option value="todos">Todos Setores</option>
              {setores.map((set) => (
                <option key={set} value={set}>
                  {set}
                </option>
              ))}
            </select>
          </div>

          <div className="relative min-w-[170px] flex-1 sm:flex-initial">
            <select
              value={selectedStatus}
              onChange={(e) => onStatusChange(e.target.value)}
              className={`w-full py-1.5 pl-2.5 pr-7 text-xs rounded-lg border focus:outline-none focus:ring-1 focus:ring-zinc-400 cursor-pointer whitespace-nowrap ${
                selectedStatus === 'infracao_clt'
                  ? 'border-rose-400 bg-rose-500/10 text-rose-800 dark:text-rose-200 font-bold'
                  : 'border-[var(--border-app)] bg-[var(--bg-card)] text-[var(--text-main)]'
              }`}
            >
              <option value="todos">Todos os Status</option>
              <option value="infracao_clt">🚨 Infração CLT (Início pré-feriado)</option>
              <option value="mes_posterior">⚡ Férias no Mês Posterior</option>
              <option value="pendente_calculo">🟡 Cálculo Pendente</option>
              <option value="calculo_realizado">🟢 Cálculo Realizado</option>
              <option value="em_ferias">🔵 Em Férias Hoje</option>
              <option value="programado">📅 Programado</option>
              <option value="concluido">⚪ Concluído</option>
              <option value="saldo">⚠️ Com Saldo Restante</option>
              <option value="abono">💰 Com Abono</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              title="Limpar todos os filtros"
            >
              <X className="h-3 w-3" />
              <span>Limpar</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-2 border-t border-[var(--border-app)]">
        <div className="flex items-center gap-1 p-1 bg-[var(--bg-muted)] rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onViewModeChange('table')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'table'
                ? 'bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xs font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <LayoutList className="h-3.5 w-3.5" />
            <span>Tabela</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('timeline')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'timeline'
                ? 'bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xs font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <CalendarRange className="h-3.5 w-3.5" />
            <span>Cronograma</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('analytics')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'analytics'
                ? 'bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xs font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <PieChart className="h-3.5 w-3.5" />
            <span>Estatísticas</span>
          </button>
        </div>

        <div className="text-xs text-[var(--text-muted)] whitespace-nowrap self-end sm:self-auto">
          Exibindo <span className="font-semibold text-[var(--text-main)]">{filteredCount}</span> de{' '}
          <span className="font-semibold text-[var(--text-main)]">{totalCount}</span> registros
        </div>
      </div>
    </div>
  );
}
