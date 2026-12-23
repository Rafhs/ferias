'use client';

import React, { useState } from 'react';
import {
  Check,
  ClipboardCopy,
  CalendarDays,
  RefreshCw,
  FileSpreadsheet,
  Settings,
  ExternalLink,
  Download,
  Moon,
  Sun,
} from 'lucide-react';
import { SheetMetadata } from '@/types/vacation';
import { isSafeHttpUrl } from '@/lib/utils';

export type ThemeMode = 'off-white' | 'dark-gray';

interface HeaderProps {
  metadata: SheetMetadata | null;
  isLoading: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onRefresh: () => void;
  onOpenSettings: () => void;
  onExportCsv: () => void;
  onCopyNextMonth: () => Promise<number>;
}

export function Header({
  metadata,
  isLoading,
  theme,
  onToggleTheme,
  onRefresh,
  onOpenSettings,
  onExportCsv,
  onCopyNextMonth,
}: HeaderProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'empty' | 'error'>('idle');

  const handleCopy = async () => {
    try {
      const total = await onCopyNextMonth();
      setCopyState(total > 0 ? 'copied' : 'empty');
    } catch {
      setCopyState('error');
    }
    setTimeout(() => setCopyState('idle'), 2500);
  };

  const formattedSyncTime = metadata?.lastSyncedAt
    ? new Date(metadata.lastSyncedAt).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const safeSheetUrl = metadata?.sheetUrl && isSafeHttpUrl(metadata.sheetUrl) ? metadata.sheetUrl : null;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-app)] bg-[var(--bg-card)]/90 backdrop-blur-md transition-colors w-full">
      <div className="w-full max-w-[98%] sm:max-w-[96%] xl:max-w-[95%] mx-auto px-2 sm:px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-lg bg-zinc-800 dark:bg-zinc-700 text-white flex items-center justify-center shrink-0 shadow-xs">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[var(--text-main)] truncate">
                Controle de Férias
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 whitespace-nowrap">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Google Sheets
              </span>
            </div>
            <p className="hidden md:block text-xs text-[var(--text-muted)] whitespace-nowrap truncate">
              Painel integrado de períodos aquisitivos e cálculo de férias
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
          {formattedSyncTime && (
            <span className="hidden xl:inline-flex text-xs text-[var(--text-muted)] mr-1">
              Sincronizado às {formattedSyncTime}
            </span>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--border-app)] bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer shadow-2xs"
            title={`Tema atual: ${theme === 'off-white' ? 'Off-White' : 'Dark Gray'}. Clique para alternar.`}
          >
            {theme === 'off-white' ? (
              <>
                <Moon className="h-3.5 w-3.5 text-zinc-600" />
                <span>Dark Gray</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Off-White</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-app)] bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--bg-muted)] transition-colors shadow-2xs disabled:opacity-60 cursor-pointer"
            title="Sincronizar com a planilha do Google Sheets"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-blue-500' : 'text-[var(--text-muted)]'}`} />
            <span className="hidden sm:inline">Sincronizar</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-app)] bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--bg-muted)] transition-colors shadow-2xs cursor-pointer"
            title="Copiar lista de quem inicia férias no mês seguinte, agrupada por empresa"
          >
            {copyState === 'copied' ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <ClipboardCopy className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            )}
            <span className="hidden sm:inline">
              {copyState === 'copied'
                ? 'Copiado!'
                : copyState === 'empty'
                ? 'Ninguém no mês seguinte'
                : copyState === 'error'
                ? 'Falha ao copiar'
                : 'Copiar mês seguinte'}
            </span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-app)] bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--bg-muted)] transition-colors shadow-2xs cursor-pointer"
            title="Exportar dados filtrados para CSV"
          >
            <Download className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span className="hidden sm:inline">Exportar</span>
          </button>

          {safeSheetUrl && (
            <a
              href={safeSheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-app)] bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--bg-muted)] transition-colors shadow-2xs"
              title="Abrir planilha no Google Sheets"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
              <span className="hidden md:inline">Planilha</span>
              <ExternalLink className="h-3 w-3 text-[var(--text-muted)]" />
            </a>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center p-2 text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-muted)] rounded-lg transition-colors cursor-pointer"
            title="Configurações da Conexão"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
