import { NextRequest, NextResponse } from 'next/server';
import {
  DEFAULT_SHEET_URL,
  extractSheetInfo,
  isValidSheetInfo,
  parseVacationRecords,
  computeKPIs,
} from '@/lib/googleSheets';

const FETCH_TIMEOUT_MS = 10_000;

const SAMPLE_FALLBACK_CSV = `NOME,EMPRESA,SETOR,AQUISITIVO,MES,INICIO,DIAS,ABONO,FIM,RETORNO,SALDO,STATUS
COLABORADOR EXEMPLO A,EMPRESA A,OPERACOES,2025 2026,dezembro,10/12/2026,20,SIM,29/12/2026,30/12/2026,0,Concluído
COLABORADOR EXEMPLO B,EMPRESA A,LOGISTICA,2025 2026,janeiro,12/01/2027,30,NAO,10/02/2027,11/02/2027,0,Programado
COLABORADOR EXEMPLO C,EMPRESA B,ADMINISTRATIVO,2025 2026,fevereiro,01/02/2027,15,NAO,15/02/2027,16/02/2027,15,Programado`;

async function fetchSheetCsv(url: string): Promise<Response> {
  return fetch(url, {
    cache: 'no-store',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: {
      Accept: 'text/csv, text/plain, */*',
    },
  });
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sheetInput = (searchParams.get('url') || DEFAULT_SHEET_URL).trim();
  const refDateStr = searchParams.get('refDate');
  const parsedRefDate = refDateStr ? new Date(refDateStr) : undefined;
  const refDate = parsedRefDate && !isNaN(parsedRefDate.getTime()) ? parsedRefDate : undefined;

  const { sheetId, gid } = extractSheetInfo(sheetInput);

  if (sheetInput && !isValidSheetInfo(sheetId, gid)) {
    return NextResponse.json(
      { success: false, error: 'URL ou ID da planilha do Google Sheets inválido.' },
      { status: 400 }
    );
  }

  let csvContent = '';
  let source: 'google-sheets' | 'fallback' = 'google-sheets';

  if (!sheetId) {
    csvContent = SAMPLE_FALLBACK_CSV;
    source = 'fallback';
  } else {
    const gvizUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&gid=${gid}`;
    const exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;

    try {
      let response = await fetchSheetCsv(gvizUrl);
      if (!response.ok) {
        response = await fetchSheetCsv(exportUrl);
      }

      if (!response.ok) {
        throw new Error(`Google Sheets returned status ${response.status}`);
      }

      csvContent = await response.text();
      if (!csvContent.toUpperCase().includes('NOME') || !csvContent.includes(',')) {
        throw new Error('Unexpected CSV format returned from Google Sheets');
      }
    } catch {
      csvContent = SAMPLE_FALLBACK_CSV;
      source = 'fallback';
    }
  }

  const records = parseVacationRecords(csvContent, refDate);
  const kpis = computeKPIs(records);

  return NextResponse.json({
    success: true,
    metadata: {
      sheetUrl: sheetInput,
      sheetId,
      lastSyncedAt: new Date().toISOString(),
      source,
      totalRows: records.length,
    },
    records,
    kpis,
  });
}
