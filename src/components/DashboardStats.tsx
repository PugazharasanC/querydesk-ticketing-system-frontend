interface StatCard {
  label: string;
  value: number;
  color: string;
}

interface Props {
  stats: StatCard[];
}

export default function DashboardStats({ stats }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
      {stats.map(({ label, value, color }) => (
        <div
          key={label}
          className="bg-[#12121f] border border-white/5 rounded-xl p-4"
        >
          <p
            className={`text-2xl font-black ${color}`}
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            {value}
          </p>
          <p className="text-[#5a5a7a] text-xs mt-1">{label}</p>
        </div>
      ))}
    </div>
  );
}
