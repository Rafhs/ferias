import { VacationRecord } from '@/types/vacation';

const LOWERCASE_WORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);

function toTitleCase(name: string): string {
  return name
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) =>
      index > 0 && LOWERCASE_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ');
}

function formatPeriod(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const pad = (n: number) => String(n).padStart(2, '0');
  const startText = `${pad(start.getDate())}/${pad(start.getMonth() + 1)}`;
  const endText = `${pad(end.getDate())}/${pad(end.getMonth() + 1)}/${end.getFullYear()}`;
  return `${startText} a ${endText}`;
}

export function getNextMonthStarters(records: VacationRecord[], reference: Date = new Date()): VacationRecord[] {
  const year = reference.getMonth() === 11 ? reference.getFullYear() + 1 : reference.getFullYear();
  const month = (reference.getMonth() + 1) % 12;

  return records
    .filter((r) => {
      if (!r.startDateIso || !r.endDateIso) return false;
      const start = new Date(r.startDateIso);
      return start.getFullYear() === year && start.getMonth() === month;
    })
    .sort((a, b) => new Date(a.startDateIso).getTime() - new Date(b.startDateIso).getTime());
}

export function buildNextMonthReport(records: VacationRecord[], reference: Date = new Date()): string {
  const byCompany = new Map<string, VacationRecord[]>();
  getNextMonthStarters(records, reference).forEach((r) => {
    const list = byCompany.get(r.empresa) ?? [];
    list.push(r);
    byCompany.set(r.empresa, list);
  });

  return [...byCompany.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([empresa, list]) => {
      const lines = list.map(
        (r) =>
          `${toTitleCase(r.nome)}, ${formatPeriod(r.startDateIso, r.endDateIso)} - ${r.dias} dias, ${
            r.abono ? 'com abono' : 'sem abono'
          }`
      );
      return `${empresa}:\n${lines.join('\n')}`;
    })
    .join('\n\n');
}
