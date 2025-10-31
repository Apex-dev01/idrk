import DeveloperConsole, { LogEntry } from "../DeveloperConsole";

const mockLogs: LogEntry[] = [
  {
    id: "1",
    timestamp: "14:32:01",
    level: "info",
    message: "WebSocket connection established to wss://play.geforcenow.com/ws",
    category: "websocket",
  },
  {
    id: "2",
    timestamp: "14:32:02",
    level: "info",
    message: "Rewriting URL: https://play.geforcenow.com/assets/main.js -> /proxy/play.geforcenow.com/assets/main.js",
    category: "rewrite",
  },
  {
    id: "3",
    timestamp: "14:32:05",
    level: "warn",
    message: "Session token refresh required in 5 minutes",
    category: "session",
  },
  {
    id: "4",
    timestamp: "14:32:10",
    level: "info",
    message: "Proxy connection active to play.geforcenow.com",
    category: "connection",
  },
  {
    id: "5",
    timestamp: "14:32:15",
    level: "error",
    message: "Failed to proxy request: CORS policy violation",
    category: "connection",
  },
];

export default function DeveloperConsoleExample() {
  return (
    <div className="p-6">
      <DeveloperConsole
        logs={mockLogs}
        onClearLogs={() => console.log("Clear logs")}
        isOpen={true}
      />
    </div>
  );
}
