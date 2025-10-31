import { useEffect, useRef, useState } from "react";
import LoadingOverlay from "./LoadingOverlay";
import ErrorDisplay from "./ErrorDisplay";

interface ProxyFrameProps {
  url: string;
  onLoad?: () => void;
  onError?: (error: string) => void;
}

export default function ProxyFrame({ url, onLoad, onError }: ProxyFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setLoadProgress(0);

    const progressInterval = setInterval(() => {
      setLoadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    return () => clearInterval(progressInterval);
  }, [url]);

  const handleLoad = () => {
    setLoadProgress(100);
    setTimeout(() => {
      setLoading(false);
      onLoad?.();
    }, 300);
  };

  const handleError = () => {
    const errorMsg = "Failed to load GeForce NOW. This may be due to CORS restrictions or network issues.";
    setError(errorMsg);
    setLoading(false);
    onError?.(errorMsg);
  };

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    if (iframeRef.current) {
      iframeRef.current.src = url;
    }
  };

  return (
    <div className="relative flex-1 bg-background" data-testid="container-proxy-frame">
      {error ? (
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="max-w-2xl w-full">
            <ErrorDisplay
              title="Proxy Error"
              message={error}
              details={`Unable to load: ${url}\n\nThis typically occurs when:\n- The target site blocks iframe embedding\n- CORS policies prevent proxying\n- The proxy server is not running\n- Network connectivity issues`}
              onRetry={handleRetry}
            />
          </div>
        </div>
      ) : (
        <>
          {loading && (
            <LoadingOverlay
              message="Connecting to GeForce NOW..."
              progress={loadProgress}
            />
          )}
          <iframe
            ref={iframeRef}
            src={url}
            className="w-full h-full border-0"
            onLoad={handleLoad}
            onError={handleError}
            title="GeForce NOW Proxy"
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
            data-testid="iframe-proxy"
          />
        </>
      )}
    </div>
  );
}
