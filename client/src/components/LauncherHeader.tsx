import { Button } from "@/components/ui/button";
import { Settings, Terminal } from "lucide-react";
import StatusBadge, { ConnectionStatus } from "./StatusBadge";
import { SiNvidia } from "react-icons/si";

interface LauncherHeaderProps {
  connectionStatus: ConnectionStatus;
  onSettingsClick: () => void;
  onConsoleToggle: () => void;
  consoleOpen: boolean;
}

export default function LauncherHeader({
  connectionStatus,
  onSettingsClick,
  onConsoleToggle,
  consoleOpen,
}: LauncherHeaderProps) {
  return (
    <header
      className="h-16 border-b bg-card flex items-center justify-between px-6 sticky top-0 z-40"
      data-testid="header-launcher"
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <SiNvidia className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold">GeForce NOW Proxy</h1>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <StatusBadge status={connectionStatus} />
        <div className="h-6 w-px bg-border" />
        <Button
          size="icon"
          variant="ghost"
          onClick={onConsoleToggle}
          className={consoleOpen ? "toggle-elevate toggle-elevated" : ""}
          data-testid="button-toggle-console"
        >
          <Terminal className="h-5 w-5" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={onSettingsClick}
          data-testid="button-settings"
        >
          <Settings className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
