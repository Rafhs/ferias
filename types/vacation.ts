export type VacationStatus =
  | 'pendente_calculo'
  | 'calculo_realizado'
  | 'em_ferias'
  | 'programado'
  | 'concluido';

export interface CltHolidayViolation {
  hasViolation: boolean;
  holidayName: string;
  holidayDate: string;
  daysBeforeHoliday: number;
  description: string;
  legalBasis: string;
}

export interface VacationRecord {
  id: string;
  nome: string;
  empresa: string;
  setor: string;
  aquisitivo: string;
  mes: string;
  inicio: string;
  fim: string;
  retorno: string;
  dias: number;
  abono: boolean;
  diasAbono: number;
  saldo: number;
  startDateIso: string;
  endDateIso: string;
  returnDateIso: string;
  status: VacationStatus;
  statusLabel: string;
  daysRemaining?: number;
  daysUntilStart?: number;
  calculationDone?: boolean;
  isCurrentlyOnVacation: boolean;
  isNextMonth?: boolean;
  nextMonthAlert?: string;
  hasSubsequentMonthVacation?: boolean;
  cltViolation?: CltHolidayViolation;
}

export interface VacationKPIs {
  totalRegistros: number;
  totalColaboradoresUnicos: number;
  emFeriasHoje: VacationRecord[];
  proximasFerias: VacationRecord[];
  concluidas: VacationRecord[];
  comSaldoPendente: VacationRecord[];
  comAbono: VacationRecord[];
  calculoPendente: VacationRecord[];
  calculoRealizado: VacationRecord[];
  noMesPosterior: VacationRecord[];
  comInfracaoClt: VacationRecord[];
  totalDiasConcedidos: number;
  saldoTotalDias: number;
  porSetor: Record<string, number>;
  porEmpresa: Record<string, number>;
  porMes: Record<string, number>;
}

export interface SheetMetadata {
  sheetUrl: string;
  sheetId: string;
  lastSyncedAt: string;
  source: 'google-sheets' | 'cache' | 'fallback';
  totalRows: number;
}
