import { useState } from "react";
import LauncherHeader from "../LauncherHeader";

export default function LauncherHeaderExample() {
  const [consoleOpen, setConsoleOpen] = useState(false);

  return (
    <LauncherHeader
      connectionStatus="connected"
      onSettingsClick={() => console.log("Settings clicked")}
      onConsoleToggle={() => setConsoleOpen(!consoleOpen)}
      consoleOpen={consoleOpen}
    />
  );
}
