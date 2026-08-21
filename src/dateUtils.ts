export type PeriodType = 'dia' | 'semana' | 'mês' | 'ano';

export interface TabPeriodInfo {
  periodType: PeriodType;
  getKey: (date?: Date) => string;
}

export function getDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getMonthKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getYearKey(date = new Date()): string {
  return String(date.getFullYear());
}

export const PERIOD_TAB_MAP: Record<string, TabPeriodInfo> = {
  diario: { periodType: 'dia', getKey: getDayKey },
  semanal: { periodType: 'semana', getKey: getWeekKey },
  mensal: { periodType: 'mês', getKey: getMonthKey },
  anual: { periodType: 'ano', getKey: getYearKey }
};

export function getDateInfo(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const dayOfMonth = date.getDate();

  const jsDay = date.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const dayOfWeekNum = jsDay === 0 ? 7 : jsDay;
  const dayOfWeekNames = [
    'Segunda-feira', 'Terça-feira', 'Quarta-feira',
    'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'
  ];
  const dayOfWeekName = dayOfWeekNames[dayOfWeekNum - 1];

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  const daysInYear = isLeapYear ? 366 : 365;

  const startOfYear = new Date(year, 0, 1);
  const diffMs = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;

  const formattedDate = `${String(dayOfMonth).padStart(2, '0')}/${String(month + 1).padStart(2, '0')}/${year}`;

  return {
    formattedDate,
    dayOfWeekName,
    dayOfWeekStr: `${dayOfWeekNum}/7`,
    dayOfMonthStr: `${dayOfMonth}/${daysInMonth}`,
    dayOfYearStr: `${dayOfYear}/${daysInYear}`
  };
}
