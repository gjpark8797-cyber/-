export type AlertItem = {
  storeName: string;
  reason: string;
  level: "crit" | "warn";
};

export function AlertList({ items }: { items: AlertItem[] }) {
  if (items.length === 0) {
    return <div className="py-6 text-center text-[13px] text-on-dark-soft">주의가 필요한 매장이 없습니다.</div>;
  }
  return (
    <div className="flex flex-col">
      {items.map((item, idx) => (
        <div
          key={`${item.storeName}-${idx}`}
          className={`flex items-start gap-2.5 py-2.5 text-[13px] ${idx > 0 ? "border-t border-white/10" : ""}`}
        >
          <span
            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ background: item.level === "crit" ? "#c64545" : "#d4a017" }}
          />
          <div>
            <div className="font-bold text-on-dark">{item.storeName}</div>
            <div className="text-[11.5px] text-on-dark-soft">{item.reason}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
