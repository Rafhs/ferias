'use client';

import React, { useState, useEffect } from 'react';
import { X, FileSpreadsheet, ExternalLink, Check, RefreshCw, Info, Link2 } from 'lucide-react';
import { isSafeHttpUrl } from '@/lib/utils';

interface SheetConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSheetUrl: string;
  onSaveSheetUrl: (newUrl: string) => void;
  isLoading: boolean;
}

const SUPPORTED_COLUMNS = [
  'NOME',
  'EMPRESA',
  'SETOR',
  'AQUISITIVO',
  'MES',
  'INICIO',
  'DIAS',
  'ABONO',
  'FIM',
  'RETORNO',
  'SALDO',
  'STATUS',
];

function SheetConfigForm({
  currentSheetUrl,
  onClose,
  onSaveSheetUrl,
  isLoading,
}: Omit<SheetConfigModalProps, 'isOpen'>) {
  const [urlInput, setUrlInput] = useState(currentSheetUrl);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    onSaveSheetUrl(trimmed);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const safePreviewUrl = isSafeHttpUrl(urlInput) ? urlInput : null;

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
            <div className="h-9 w-9 rounded-lg bg-[var(--bg-card)] border border-[var(--border-app)] flex items-center justify-center text-emerald-600 shrink-0">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[var(--text-main)] tracking-tight whitespace-nowrap truncate">
                Conexão com Google Sheets
              </h2>
              <p className="text-xs text-[var(--text-muted)] whitespace-nowrap truncate">
                Configure a planilha de origem dos dados
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-main)] flex items-center gap-1.5 whitespace-nowrap">
              <Link2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span>Link ou ID da Planilha (Leitura Pública)</span>
            </label>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--border-app)] bg-[var(--bg-muted)] text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-zinc-400 font-mono"
            />
          </div>

          {safePreviewUrl && (
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-muted)] border border-[var(--border-app)] text-xs">
              <span className="text-[var(--text-muted)] whitespace-nowrap">Abrir planilha no navegador:</span>
              <a
                href={safePreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                <span>Acessar no Google Sheets</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-main)] flex items-center gap-1.5 whitespace-nowrap">
              <Info className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span>Colunas Suportadas (Leitura Automática):</span>
            </span>
            <div className="flex flex-wrap gap-1">
              {SUPPORTED_COLUMNS.map((col) => (
                <span
                  key={col}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono border whitespace-nowrap ${
                    col === 'STATUS'
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-bold'
                      : 'bg-[var(--bg-muted)] text-[var(--text-muted)] border-[var(--border-app)]'
                  }`}
                >
                  {col}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              O status exibido no dashboard é lido diretamente da coluna <strong>STATUS</strong> da planilha.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-app)]">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer whitespace-nowrap"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-zinc-800 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Sincronizando...</span>
                </>
              ) : saveSuccess ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Salvo!</span>
                </>
              ) : (
                <span>Salvar & Sincronizar</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SheetConfigModal({ isOpen, ...props }: SheetConfigModalProps) {
  if (!isOpen) return null;
  return <SheetConfigForm key={props.currentSheetUrl} {...props} />;
}
