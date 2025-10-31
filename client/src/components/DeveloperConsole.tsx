import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface LogEntry {
  id: string;
  timestamp: string;
  level: "info" | "warn" | "error";
  message: string;
  category: "connection" | "rewrite" | "session" | "websocket";
}

interface DeveloperConsoleProps {
  logs: LogEntry[];
  onClearLogs: () => void;
  isOpen: boolean;
}

const levelColors = {
  info: "bg-primary/10 text-primary-foreground/90 border-primary/20",
  warn: "bg-status-away/10 text-status-away border-status-away/20",
  error: "bg-destructive/10 text-destructive border-destructive/20",
};

export default function DeveloperConsole({ logs, onClearLogs, isOpen }: DeveloperConsoleProps) {
  const [activeTab, setActiveTab] = useState("all");

  if (!isOpen) return null;

  const filterLogs = (category?: string) => {
    if (!category || category === "all") return logs;
    return logs.filter((log) => log.category === category);
  };

  const renderLogEntry = (log: LogEntry) => (
    <div
      key={log.id}
      className="flex gap-3 py-2 px-3 hover-elevate rounded-md text-sm font-mono border-b border-border/50 last:border-0"
      data-testid={`log-entry-${log.id}`}
    >
      <span className="text-xs text-muted-foreground min-w-[70px]">{log.timestamp}</span>
      <Badge
        variant="outline"
        className={`text-xs uppercase px-1.5 py-0 h-5 min-w-[50px] justify-center ${levelColors[log.level]}`}
      >
        {log.level}
      </Badge>
      <span className="flex-1 break-all">{log.message}</span>
    </div>
  );

  return (
    <Card className="border-t" data-testid="card-developer-console">
      <div className="flex items-center justify-between p-3 border-b">
        <h3 className="text-sm font-semibold">Developer Console</h3>
        <Button
          size="sm"
          variant="outline"
          onClick={onClearLogs}
          data-testid="button-clear-logs"
        >
          <Trash2 className="h-3.5 w-3.5 mr-1.5" />
          Clear Logs
        </Button>
      </div>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="border-b px-3">
          <TabsList className="h-9 bg-transparent border-0 p-0">
            <TabsTrigger value="all" className="text-xs" data-testid="tab-all-logs">
              All Logs
            </TabsTrigger>
            <TabsTrigger value="connection" className="text-xs" data-testid="tab-connection">
              Connection
            </TabsTrigger>
            <TabsTrigger value="rewrite" className="text-xs" data-testid="tab-rewrite">
              URL Rewrites
            </TabsTrigger>
            <TabsTrigger value="session" className="text-xs" data-testid="tab-session">
              Session
            </TabsTrigger>
            <TabsTrigger value="websocket" className="text-xs" data-testid="tab-websocket">
              WebSocket
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="all" className="mt-0">
          <ScrollArea className="h-80">
            <div className="p-2">{filterLogs("all").map(renderLogEntry)}</div>
          </ScrollArea>
        </TabsContent>
        <TabsContent value="connection" className="mt-0">
          <ScrollArea className="h-80">
            <div className="p-2">{filterLogs("connection").map(renderLogEntry)}</div>
          </ScrollArea>
        </TabsContent>
        <TabsContent value="rewrite" className="mt-0">
          <ScrollArea className="h-80">
            <div className="p-2">{filterLogs("rewrite").map(renderLogEntry)}</div>
          </ScrollArea>
        </TabsContent>
        <TabsContent value="session" className="mt-0">
          <ScrollArea className="h-80">
            <div className="p-2">{filterLogs("session").map(renderLogEntry)}</div>
          </ScrollArea>
        </TabsContent>
        <TabsContent value="websocket" className="mt-0">
          <ScrollArea className="h-80">
            <div className="p-2">{filterLogs("websocket").map(renderLogEntry)}</div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
