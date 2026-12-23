'use client';

import React, { useState, useEffect, useMemo, useCallback, useSyncExternalStore } from 'react';
import { VacationRecord, SheetMetadata } from '@/types/vacation';
import { DEFAULT_SHEET_URL, computeKPIs } from '@/lib/googleSheets';
import { buildNextMonthReport, getNextMonthStarters } from '@/lib/vacationReport';
import { Header, ThemeMode } from '@/components/Header';
import { FilterBar, ViewMode } from '@/components/FilterBar';
import { VacationTable } from '@/components/VacationTable';
import { VacationTimeline } from '@/components/VacationTimeline';
import { VacationAnalytics } from '@/components/VacationAnalytics';
import { EmployeeDetailModal } from '@/components/EmployeeDetailModal';
import { SheetConfigModal } from '@/components/SheetConfigModal';
import { AlertCircle, RefreshCw, AlertOctagon } from 'lucide-react';

const STORAGE_EVENT = 'vacations-storage-change';

function subscribeStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function useStoredValue(key: string, fallback: string): [string, (value: string) => void] {
  const value = useSyncExternalStore(
    subscribeStorage,
    () => localStorage.getItem(key) || fallback,
    () => fallback
  );

  const setValue = useCallback(
    (next: string) => {
      localStorage.setItem(key, next);
      window.dispatchEvent(new Event(STORAGE_EVENT));
    },
    [key]
  );

  return [value, setValue];
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value);
  const safe = raw.length > 1 && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function Home() {
  const [records, setRecords] = useState<VacationRecord[]>([]);
  const [metadata, setMetadata] = useState<SheetMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [storedTheme, setStoredTheme] = useStoredValue('vacations_theme', 'off-white');
  const theme: ThemeMode = storedTheme === 'dark-gray' ? 'dark-gray' : 'off-white';
  const [sheetUrl, setSheetUrl] = useStoredValue('vacations_sheet_url', DEFAULT_SHEET_URL);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmpresa, setSelectedEmpresa] = useState('todos');
  const [selectedSetor, setSelectedSetor] = useState('todos');
  const [selectedStatus, setSelectedStatus] = useState('todos');
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  const [selectedEmployee, setSelectedEmployee] = useState<VacationRecord | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark-gray', theme === 'dark-gray');
  }, [theme]);

  useEffect(() => {
    localStorage.removeItem('vacations_custom_statuses');
  }, []);

  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch(`/api/vacations?url=${encodeURIComponent(sheetUrl)}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`Erro ao consultar dados da planilha (status ${res.status})`);
        }
        const data = await res.json();
        if (!data.records) {
          throw new Error('Formato de resposta inesperado.');
        }
        setRecords(data.records as VacationRecord[]);
        setMetadata(data.metadata);
        setError(null);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'Falha ao sincronizar com Google Sheets';
        setError(msg);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [sheetUrl, refreshTick]);

  const handleToggleTheme = () => {
    setStoredTheme(theme === 'off-white' ? 'dark-gray' : 'off-white');
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setError(null);
    setRefreshTick((n) => n + 1);
  };

  const handleSaveSheetUrl = (newUrl: string) => {
    setIsLoading(true);
    setError(null);
    setSheetUrl(newUrl);
    setIsSettingsOpen(false);
  };

  const empresas = useMemo(
    () => Array.from(new Set(records.map((r) => r.empresa).filter(Boolean))).sort(),
    [records]
  );

  const setores = useMemo(
    () => Array.from(new Set(records.map((r) => r.setor).filter(Boolean))).sort(),
    [records]
  );

  const kpis = useMemo(() => (records.length > 0 ? computeKPIs(records) : null), [records]);

  const filteredRecords = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return records.filter((item) => {
      if (query) {
        const matches =
          item.nome.toLowerCase().includes(query) ||
          item.empresa.toLowerCase().includes(query) ||
          item.setor.toLowerCase().includes(query);
        if (!matches) return false;
      }

      if (selectedEmpresa !== 'todos' && item.empresa !== selectedEmpresa) return false;
      if (selectedSetor !== 'todos' && item.setor !== selectedSetor) return false;

      if (selectedStatus === 'infracao_clt' && !item.cltViolation?.hasViolation) return false;
      if (selectedStatus === 'mes_posterior' && !(item.isNextMonth || item.hasSubsequentMonthVacation)) return false;
      if (selectedStatus === 'pendente_calculo' && item.status !== 'pendente_calculo') return false;
      if (selectedStatus === 'calculo_realizado' && item.status !== 'calculo_realizado') return false;
      if (selectedStatus === 'em_ferias' && !(item.isCurrentlyOnVacation || item.status === 'em_ferias')) return false;
      if (selectedStatus === 'programado' && item.status !== 'programado') return false;
      if (selectedStatus === 'concluido' && item.status !== 'concluido') return false;
      if (selectedStatus === 'saldo' && item.saldo <= 0) return false;
      if (selectedStatus === 'abono' && !item.abono) return false;

      return true;
    });
  }, [records, searchTerm, selectedEmpresa, selectedSetor, selectedStatus]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedEmpresa('todos');
    setSelectedSetor('todos');
    setSelectedStatus('todos');
  };

  const handleCopyNextMonth = async (): Promise<number> => {
    const total = getNextMonthStarters(records).length;
    if (total === 0) return 0;
    await navigator.clipboard.writeText(buildNextMonthReport(records));
    return total;
  };

  const handleExportCsv = () => {
    if (filteredRecords.length === 0) return;

    const headers = [
      'NOME',
      'EMPRESA',
      'SETOR',
      'AQUISITIVO',
      'MES',
      'INICIO',
      'DIAS',
      'ABONO',
      'DIAS_ABONO',
      'FIM',
      'RETORNO',
      'SALDO',
      'STATUS',
      'INFRACAO_CLT',
    ];

    const rows = filteredRecords.map((r) => [
      escapeCsvCell(r.nome),
      escapeCsvCell(r.empresa),
      escapeCsvCell(r.setor),
      escapeCsvCell(r.aquisitivo),
      escapeCsvCell(r.mes),
      escapeCsvCell(r.inicio),
      r.dias,
      r.abono ? 'SIM' : 'NAO',
      r.diasAbono || 0,
      escapeCsvCell(r.fim),
      escapeCsvCell(r.retorno),
      r.saldo,
      escapeCsvCell(r.statusLabel),
      escapeCsvCell(r.cltViolation?.hasViolation ? r.cltViolation.description : 'REGULAR'),
    ]);

    const csvString = '\uFEFF' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `controle-ferias-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-app)] text-[var(--text-main)] transition-colors w-full">
      <Header
        metadata={metadata}
        isLoading={isLoading}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onRefresh={handleRefresh}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onExportCsv={handleExportCsv}
        onCopyNextMonth={handleCopyNextMonth}
      />

      <main className="w-full max-w-[98%] sm:max-w-[96%] xl:max-w-[95%] mx-auto px-2 sm:px-4 lg:px-6 py-5 space-y-4 transition-all">
        {error && (
          <div className="p-3.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-500/10 text-rose-900 dark:text-rose-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold whitespace-nowrap truncate">{error}</p>
                <p className="text-[11px] text-rose-700 dark:text-rose-300 whitespace-nowrap truncate">
                  Dados de contingência carregados para continuar trabalhando normalmente.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-rose-600 text-white hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Tentar Novamente</span>
            </button>
          </div>
        )}

        {isLoading && records.length === 0 ? (
          <div className="py-20 text-center space-y-2">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto text-[var(--text-muted)]" />
            <p className="text-xs font-medium text-[var(--text-muted)] whitespace-nowrap">
              Sincronizando dados com a planilha do Google Sheets...
            </p>
          </div>
        ) : (
          <>
            {kpis?.comInfracaoClt && kpis.comInfracaoClt.length > 0 && (
              <div className="p-3.5 rounded-xl border border-rose-400/80 dark:border-rose-700/80 bg-rose-500/15 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs animate-in fade-in">
                <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                  <AlertOctagon className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5 sm:mt-0" />
                  <div className="min-w-0 text-xs">
                    <p className="font-bold text-rose-900 dark:text-rose-200">
                      Atenção CLT (Art. 134, § 3º): {kpis.comInfracaoClt.length}{' '}
                      {kpis.comInfracaoClt.length === 1
                        ? 'colaborador com início de férias irregular'
                        : 'colaboradores com início de férias irregular'}{' '}
                      (início até 2 dias antes de feriados)
                    </p>
                    <p className="text-[11px] text-rose-800 dark:text-rose-300 mt-0.5">
                      {kpis.comInfracaoClt.map((c) => `${c.nome}: ${c.cltViolation?.description}`).join(' | ')}.
                      As linhas correspondentes estão destacadas em vermelho.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStatus(selectedStatus === 'infracao_clt' ? 'todos' : 'infracao_clt')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs self-start sm:self-auto ${
                    selectedStatus === 'infracao_clt'
                      ? 'bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900'
                      : 'bg-rose-600 text-white hover:bg-rose-700'
                  }`}
                >
                  <AlertOctagon className="h-3.5 w-3.5" />
                  <span>{selectedStatus === 'infracao_clt' ? 'Ver Todos os Registros' : 'Filtrar Apenas Infrações'}</span>
                </button>
              </div>
            )}

            <FilterBar
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              selectedEmpresa={selectedEmpresa}
              onEmpresaChange={setSelectedEmpresa}
              selectedSetor={selectedSetor}
              onSetorChange={setSelectedSetor}
              selectedStatus={selectedStatus}
              onStatusChange={setSelectedStatus}
              empresas={empresas}
              setores={setores}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onResetFilters={handleResetFilters}
              filteredCount={filteredRecords.length}
              totalCount={records.length}
            />

            {viewMode === 'table' && (
              <VacationTable
                records={filteredRecords}
                onSelectEmployee={setSelectedEmployee}
                selectedEmpresa={selectedEmpresa}
                onEmpresaChange={setSelectedEmpresa}
                empresas={empresas}
                selectedSetor={selectedSetor}
                onSetorChange={setSelectedSetor}
                setores={setores}
              />
            )}

            {viewMode === 'timeline' && (
              <VacationTimeline records={filteredRecords} onSelectEmployee={setSelectedEmployee} />
            )}

            {viewMode === 'analytics' && <VacationAnalytics kpis={kpis} records={filteredRecords} />}
          </>
        )}
      </main>

      <EmployeeDetailModal record={selectedEmployee} onClose={() => setSelectedEmployee(null)} />

      <SheetConfigModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentSheetUrl={sheetUrl}
        onSaveSheetUrl={handleSaveSheetUrl}
        isLoading={isLoading}
      />
    </div>
  );
}
