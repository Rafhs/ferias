import { VacationRecord, VacationKPIs } from '@/types/vacation';
import { checkCltHolidayViolation } from '@/lib/cltValidation';

export const DEFAULT_SHEET_URL = process.env.NEXT_PUBLIC_DEFAULT_SHEET_URL ?? '';

const SHEET_ID_PATTERN = /^[a-zA-Z0-9_-]{10,120}$/;
const GID_PATTERN = /^\d{1,20}$/;

export function extractSheetInfo(urlOrId: string): { sheetId: string; gid: string } {
  const trimmed = urlOrId.trim();

  if (!trimmed) {
    return { sheetId: '', gid: '0' };
  }

  if (!trimmed.includes('/') && !trimmed.includes('.')) {
    return { sheetId: trimmed, gid: '0' };
  }

  const idMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  const sheetId = idMatch ? idMatch[1] : '';
  const gidMatch = trimmed.match(/gid=([0-9]+)/);
  const gid = gidMatch ? gidMatch[1] : '0';

  return { sheetId, gid };
}

export function isValidSheetInfo(sheetId: string, gid: string): boolean {
  return SHEET_ID_PATTERN.test(sheetId) && GID_PATTERN.test(gid);
}

export function parseCsv(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let insideQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentCell += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if ((char === '\r' || char === '\n') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      currentRow.push(currentCell.trim());
      currentCell = '';
      if (currentRow.some((c) => c.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
    } else {
      currentCell += char;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((c) => c.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

export function normalizeDateString(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.trim().split('/');
  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0');
    const month = parts[1].padStart(2, '0');
    let year = parts[2].trim();
    if (year.length === 2) {
      year = `20${year}`;
    }
    return `${day}/${month}/${year}`;
  }
  return dateStr.trim();
}

export function parseBrDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  const parts = normalizeDateString(dateStr).split('/');
  if (parts.length !== 3) return null;

  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const year = parseInt(parts[2], 10);
  if (isNaN(day) || isNaN(month) || isNaN(year)) return null;

  const date = new Date(year, month, day, 0, 0, 0, 0);
  return isNaN(date.getTime()) ? null : date;
}

export function normalizeHeader(header: string): string {
  return header
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function parseVacationRecords(csvText: string, referenceDate?: Date): VacationRecord[] {
  const rows = parseCsv(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map(normalizeHeader);

  const colNome = headers.findIndex((h) => h === 'NOME');
  const colEmpresa = headers.findIndex((h) => h === 'EMPRESA');
  const colSetor = headers.findIndex((h) => h === 'SETOR');
  const colAquisitivo = headers.findIndex((h) => h.includes('AQUISITIVO'));
  const colMes = headers.findIndex((h) => h === 'MES');
  const colInicio = headers.findIndex((h) => h.includes('INICIO'));
  const colDias = headers.findIndex((h) => h === 'DIAS');
  const colAbono = headers.findIndex((h) => h === 'ABONO');
  const colDiasAbono = headers.findIndex((h) => h.includes('ABONO') && (h.includes('DIAS') || h.includes('(')));
  const colFim = headers.findIndex((h) => h.includes('FIM'));
  const colRetorno = headers.findIndex((h) => h.includes('RETORNO'));
  const colSaldo = headers.findIndex((h) => h.includes('SALDO'));
  const colStatus = headers.findIndex(
    (h) => h === 'STATUS' || h === 'STATUS CALCULO' || h.includes('STATUS') || h === 'CALCULO'
  );

  const today = referenceDate ? new Date(referenceDate) : new Date();
  today.setHours(0, 0, 0, 0);

  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const nextCalendarYear = currentMonth === 11 ? currentYear + 1 : currentYear;
  const nextCalendarMonth = (currentMonth + 1) % 12;

  const records: VacationRecord[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const nome = (colNome !== -1 ? row[colNome] : row[0]) || '';
    if (!nome.trim()) continue;

    const empresa = (colEmpresa !== -1 ? row[colEmpresa] : row[1]) || 'Geral';
    const setor = (colSetor !== -1 ? row[colSetor] : row[2]) || 'Geral';
    const aquisitivo = (colAquisitivo !== -1 ? row[colAquisitivo] : row[3]) || '-';
    const mes = (colMes !== -1 ? row[colMes] : row[4]) || '';
    const rawInicio = (colInicio !== -1 ? row[colInicio] : row[5]) || '';
    const diasStr = (colDias !== -1 ? row[colDias] : row[6]) || '0';
    const abonoStr = (colAbono !== -1 ? row[colAbono] : row[7]) || 'NAO';
    const diasAbonoStr = (colDiasAbono !== -1 ? row[colDiasAbono] : row[8]) || '0';
    const rawFim = (colFim !== -1 ? row[colFim] : row[9]) || '';
    const rawRetorno = (colRetorno !== -1 ? row[colRetorno] : row[10]) || '';
    const saldoStr = (colSaldo !== -1 ? row[colSaldo] : row[11]) || '0';
    const statusRaw = colStatus !== -1 && row[colStatus] ? row[colStatus].trim() : '';
    const statusFromSheet = statusRaw ? normalizeHeader(statusRaw) : '';

    const inicioStr = normalizeDateString(rawInicio);
    const fimStr = normalizeDateString(rawFim);
    const retornoStr = normalizeDateString(rawRetorno);

    const dias = parseInt(diasStr.replace(/\D/g, ''), 10) || 0;
    const diasAbono = parseInt(diasAbonoStr.replace(/\D/g, ''), 10) || 0;
    const saldo = parseInt(saldoStr.replace(/\D/g, ''), 10) || 0;
    const hasAbono = normalizeHeader(abonoStr).startsWith('SIM');

    const startDate = parseBrDate(inicioStr);
    const endDate = parseBrDate(fimStr);
    const returnDate = parseBrDate(retornoStr);

    let status: VacationRecord['status'] = 'pendente_calculo';
    let statusLabel = 'Cálculo Pendente';
    let daysRemaining: number | undefined;
    let daysUntilStart: number | undefined;
    let isNextMonth = false;
    let nextMonthAlert: string | undefined;
    let isCurrentlyOnVacation = false;

    if (startDate && endDate) {
      if (today >= startDate && today <= endDate) {
        isCurrentlyOnVacation = true;
        status = 'em_ferias';
        statusLabel = 'Em Férias Hoje';
        daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
      } else if (today < startDate) {
        status = 'pendente_calculo';
        statusLabel = 'Cálculo Pendente';
        daysUntilStart = Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      } else {
        status = 'concluido';
        statusLabel = 'Concluído';
      }

      if (startDate.getFullYear() === nextCalendarYear && startDate.getMonth() === nextCalendarMonth) {
        isNextMonth = true;
        const monthName = startDate.toLocaleDateString('pt-BR', { month: 'long' });
        const capitalizedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);
        nextMonthAlert = `Férias no Próximo Mês (${capitalizedMonth})`;
      }
    }

    const cltViolation = checkCltHolidayViolation(startDate);

    let calculationDone = false;
    if (statusRaw) {
      statusLabel = statusRaw;
      if (statusFromSheet.includes('CONCLUID')) {
        status = 'concluido';
      } else if (statusFromSheet.includes('PROGRAMAD')) {
        status = 'programado';
      } else if (statusFromSheet.includes('FERIAS')) {
        status = 'em_ferias';
      } else if (
        statusFromSheet.includes('REALIZADO') ||
        statusFromSheet.includes('CALCULADO') ||
        statusFromSheet === 'SIM' ||
        statusFromSheet === 'OK'
      ) {
        status = 'calculo_realizado';
        calculationDone = true;
      } else if (
        statusFromSheet.includes('PENDENTE') ||
        statusFromSheet === 'NAO' ||
        statusFromSheet === 'A FAZER' ||
        statusFromSheet === 'ABERTO'
      ) {
        status = 'pendente_calculo';
      }
    }

    records.push({
      id: `vac-${i}-${nome.replace(/\s+/g, '-').toLowerCase()}`,
      nome: nome.trim(),
      empresa: empresa.trim(),
      setor: setor.trim(),
      aquisitivo: aquisitivo.trim(),
      mes: mes.trim().toLowerCase(),
      inicio: inicioStr,
      fim: fimStr,
      retorno: retornoStr,
      dias,
      abono: hasAbono,
      diasAbono: hasAbono && diasAbono === 0 ? 10 : diasAbono,
      saldo,
      startDateIso: startDate ? startDate.toISOString() : '',
      endDateIso: endDate ? endDate.toISOString() : '',
      returnDateIso: returnDate ? returnDate.toISOString() : '',
      status,
      statusLabel,
      daysRemaining,
      daysUntilStart,
      calculationDone,
      isCurrentlyOnVacation,
      isNextMonth,
      nextMonthAlert,
      cltViolation,
    });
  }

  records.forEach((r) => {
    const rStart = r.startDateIso ? new Date(r.startDateIso) : null;
    if (!rStart) return;

    const subsequentYear = rStart.getMonth() === 11 ? rStart.getFullYear() + 1 : rStart.getFullYear();
    const subsequentMonth = (rStart.getMonth() + 1) % 12;

    const hasSubsequent = records.some((other) => {
      if (other.id === r.id || other.nome.toUpperCase().trim() !== r.nome.toUpperCase().trim()) {
        return false;
      }
      const oStart = other.startDateIso ? new Date(other.startDateIso) : null;
      return oStart && oStart.getFullYear() === subsequentYear && oStart.getMonth() === subsequentMonth;
    });

    if (hasSubsequent) {
      r.hasSubsequentMonthVacation = true;
      if (!r.nextMonthAlert) {
        r.nextMonthAlert = 'Possui programação no mês subsequente';
      }
    }
  });

  return records;
}

export function computeKPIs(records: VacationRecord[]): VacationKPIs {
  const emFeriasHoje = records.filter((r) => r.isCurrentlyOnVacation || r.status === 'em_ferias');
  const proximasFerias = records.filter((r) => !r.isCurrentlyOnVacation && r.status === 'programado');
  const concluidas = records.filter((r) => r.status === 'concluido');
  const comSaldoPendente = records.filter((r) => r.saldo > 0);
  const comAbono = records.filter((r) => r.abono);
  const calculoPendente = records.filter((r) => r.status === 'pendente_calculo');
  const calculoRealizado = records.filter((r) => r.status === 'calculo_realizado');
  const noMesPosterior = records.filter((r) => r.isNextMonth || r.hasSubsequentMonthVacation);
  const comInfracaoClt = records.filter((r) => r.cltViolation?.hasViolation);

  const uniqueNames = new Set(records.map((r) => r.nome.toUpperCase().trim()));
  const totalDiasConcedidos = records.reduce((acc, r) => acc + r.dias, 0);
  const saldoTotalDias = records.reduce((acc, r) => acc + r.saldo, 0);

  const porSetor: Record<string, number> = {};
  const porEmpresa: Record<string, number> = {};
  const porMes: Record<string, number> = {};

  records.forEach((r) => {
    if (r.setor) porSetor[r.setor] = (porSetor[r.setor] || 0) + 1;
    if (r.empresa) porEmpresa[r.empresa] = (porEmpresa[r.empresa] || 0) + 1;
    if (r.mes) {
      const mesNorm = r.mes.charAt(0).toUpperCase() + r.mes.slice(1);
      porMes[mesNorm] = (porMes[mesNorm] || 0) + 1;
    }
  });

  return {
    totalRegistros: records.length,
    totalColaboradoresUnicos: uniqueNames.size,
    emFeriasHoje,
    proximasFerias,
    concluidas,
    comSaldoPendente,
    comAbono,
    calculoPendente,
    calculoRealizado,
    noMesPosterior,
    comInfracaoClt,
    totalDiasConcedidos,
    saldoTotalDias,
    porSetor,
    porEmpresa,
    porMes,
  };
}
