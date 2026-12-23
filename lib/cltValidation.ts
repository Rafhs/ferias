import { CltHolidayViolation } from '@/types/vacation';

const DAY_MS = 1000 * 60 * 60 * 24;

export function getBrazilianHolidays(year: number): Array<{ name: string; date: Date; dateStr: string }> {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  const easterDate = new Date(year, month, day, 0, 0, 0, 0);

  const addDays = (base: Date, days: number): Date => {
    const res = new Date(base.getTime());
    res.setDate(res.getDate() + days);
    res.setHours(0, 0, 0, 0);
    return res;
  };

  const holidays = [
    { name: 'Confraternização Universal (Ano Novo)', date: new Date(year, 0, 1) },
    { name: 'Carnaval', date: addDays(easterDate, -47) },
    { name: 'Sexta-feira Santa (Paixão de Cristo)', date: addDays(easterDate, -2) },
    { name: 'Domingo de Páscoa', date: easterDate },
    { name: 'Tiradentes', date: new Date(year, 3, 21) },
    { name: 'Dia Mundial do Trabalho', date: new Date(year, 4, 1) },
    { name: 'Corpus Christi', date: addDays(easterDate, 60) },
    { name: 'Independência do Brasil', date: new Date(year, 8, 7) },
    { name: 'Nossa Senhora Aparecida', date: new Date(year, 9, 12) },
    { name: 'Finados', date: new Date(year, 10, 2) },
    { name: 'Proclamação da República', date: new Date(year, 10, 15) },
    { name: 'Dia Nacional de Zumbi e da Consciência Negra', date: new Date(year, 10, 20) },
    { name: 'Natal', date: new Date(year, 11, 25) },
  ];

  return holidays.map((holiday) => ({
    name: holiday.name,
    date: holiday.date,
    dateStr: `${String(holiday.date.getDate()).padStart(2, '0')}/${String(holiday.date.getMonth() + 1).padStart(2, '0')}/${holiday.date.getFullYear()}`,
  }));
}

export function checkCltHolidayViolation(startDate: Date | null): CltHolidayViolation | undefined {
  if (!startDate || isNaN(startDate.getTime())) return undefined;

  const startMs = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()).getTime();
  const year = startDate.getFullYear();
  const holidays = [...getBrazilianHolidays(year), ...getBrazilianHolidays(year + 1)];

  for (const holiday of holidays) {
    const diffDays = Math.round((holiday.date.getTime() - startMs) / DAY_MS);

    if (diffDays >= 0 && diffDays <= 2) {
      const description =
        diffDays === 0
          ? `Início irregular no próprio feriado nacional: ${holiday.name} (${holiday.dateStr})`
          : `Início irregular ${diffDays} ${diffDays === 1 ? 'dia' : 'dias'} antes do feriado nacional de ${holiday.name} (${holiday.dateStr})`;

      return {
        hasViolation: true,
        holidayName: holiday.name,
        holidayDate: holiday.dateStr,
        daysBeforeHoliday: diffDays,
        description,
        legalBasis: 'CLT Art. 134, § 3º: É vedado o início das férias no período de dois dias que antecede feriado ou descanso semanal remunerado.',
      };
    }
  }

  return undefined;
}
