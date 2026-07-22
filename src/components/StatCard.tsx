import { CountUp } from './CountUp';

interface StatCardProps {
  value: number | string;
  label: string;
  sub?: string;
  hero?: boolean;
  format?: (n: number) => string;
}

export function StatCard({ value, label, sub, hero, format }: StatCardProps) {
  return (
    <div className={`stat-card${hero ? ' hero' : ''}`}>
      <div className="num mono">{typeof value === 'number' ? <CountUp value={value} format={format} /> : value}</div>
      <div className="lbl">{label}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  );
}
