import { Circle, Wifi, WifiOff, AlertCircle, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export type ConnectionStatus = "connecting" | "connected" | "disconnected" | "error";

interface StatusBadgeProps {
  status: ConnectionStatus;
  className?: string;
}

const statusConfig = {
  connecting: {
    icon: Loader2,
    label: "Connecting",
    variant: "secondary" as const,
    iconClass: "animate-spin",
  },
  connected: {
    icon: Wifi,
    label: "Connected",
    variant: "default" as const,
    iconClass: "text-status-online",
  },
  disconnected: {
    icon: WifiOff,
    label: "Disconnected",
    variant: "secondary" as const,
    iconClass: "text-muted-foreground",
  },
  error: {
    icon: AlertCircle,
    label: "Error",
    variant: "destructive" as const,
    iconClass: "",
  },
};

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className={className} data-testid={`status-${status}`}>
      <Icon className={`h-3 w-3 mr-1.5 ${config.iconClass}`} />
      <span className="text-xs font-medium">{config.label}</span>
    </Badge>
  );
}
