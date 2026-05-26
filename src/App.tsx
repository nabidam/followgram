import { Loader2 } from 'lucide-react';
import { useZipProcessor } from './hooks/useZipProcessor';
import { UploadStep } from './components/UploadStep';
import { Dashboard } from './components/Dashboard';

export default function App() {
  const { processFile, status, result, error, reset } = useZipProcessor();

  if (status === 'processing') {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Analyzing your Instagram data…
          </p>
        </div>
      </div>
    );
  }

  if (status === 'success' && result) {
    return <Dashboard result={result} onReset={reset} />;
  }

  return <UploadStep onFile={processFile} error={error} />;
}
