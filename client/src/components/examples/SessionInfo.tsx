import SessionInfo from "../SessionInfo";

export default function SessionInfoExample() {
  return (
    <div className="p-6">
      <SessionInfo
        sessionId="a1b2c3d4-e5f6-7890"
        loginStatus="logged-in"
        duration="2h 34m"
        onReload={() => console.log("Reload session")}
        onClearCookies={() => console.log("Clear cookies")}
        onForceLogout={() => console.log("Force logout")}
      />
    </div>
  );
}
