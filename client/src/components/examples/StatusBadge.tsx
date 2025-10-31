import StatusBadge from "../StatusBadge";

export default function StatusBadgeExample() {
  return (
    <div className="flex gap-3 flex-wrap">
      <StatusBadge status="connecting" />
      <StatusBadge status="connected" />
      <StatusBadge status="disconnected" />
      <StatusBadge status="error" />
    </div>
  );
}
