import ErrorDisplay from "../ErrorDisplay";

export default function ErrorDisplayExample() {
  return (
    <div className="p-6 max-w-2xl">
      <ErrorDisplay
        title="Connection Failed"
        message="Unable to establish a connection to GeForce NOW. This may be due to CORS policy restrictions or network issues."
        details="Error: net::ERR_BLOCKED_BY_CLIENT
  at fetch (https://play.geforcenow.com/api/v1/status)
  Status: 0
  Response: undefined"
        onRetry={() => console.log("Retry clicked")}
        onCheckLogs={() => console.log("Check logs clicked")}
        onResetSession={() => console.log("Reset session clicked")}
      />
    </div>
  );
}
