import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RotateCw, Trash2, LogOut, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface SessionInfoProps {
  sessionId: string;
  loginStatus: "logged-in" | "logged-out" | "unknown";
  duration: string;
  onReload: () => void;
  onClearCookies: () => void;
  onForceLogout: () => void;
}

export default function SessionInfo({
  sessionId,
  loginStatus,
  duration,
  onReload,
  onClearCookies,
  onForceLogout,
}: SessionInfoProps) {
  const statusColors = {
    "logged-in": "bg-status-online",
    "logged-out": "bg-status-offline",
    "unknown": "bg-status-away",
  };

  return (
    <Card className="p-4" data-testid="card-session-info">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4 flex-wrap">
          <div>
            <div className="text-xs text-muted-foreground mb-1">Session ID</div>
            <div className="text-sm font-mono" data-testid="text-session-id">{sessionId}</div>
          </div>
          <div className="h-8 w-px bg-border" />
          <div>
            <div className="text-xs text-muted-foreground mb-1">Status</div>
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${statusColors[loginStatus]}`} />
              <span className="text-sm capitalize" data-testid="text-login-status">{loginStatus.replace("-", " ")}</span>
            </div>
          </div>
          <div className="h-8 w-px bg-border" />
          <div>
            <div className="text-xs text-muted-foreground mb-1">Duration</div>
            <div className="flex items-center gap-1.5 text-sm" data-testid="text-duration">
              <Clock className="h-3 w-3 text-muted-foreground" />
              {duration}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="sm"
            variant="outline"
            onClick={onReload}
            data-testid="button-reload-session"
          >
            <RotateCw className="h-3.5 w-3.5 mr-1.5" />
            Reload
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onClearCookies}
            data-testid="button-clear-cookies"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1.5" />
            Clear Cookies
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onForceLogout}
            data-testid="button-force-logout"
          >
            <LogOut className="h-3.5 w-3.5 mr-1.5" />
            Logout
          </Button>
        </div>
      </div>
    </Card>
  );
}
