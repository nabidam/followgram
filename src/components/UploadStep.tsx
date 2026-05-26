import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './ThemeToggle';

interface UploadStepProps {
  onFile: (file: File) => void;
  error: string | null;
}

export function UploadStep({ onFile, error }: UploadStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center bg-background p-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Followgram
          </h1>
          <p className="text-muted-foreground">
            Analyze your Instagram follower network — 100% private, runs in
            your browser.
          </p>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'cursor-pointer rounded-xl border-2 border-dashed p-10 transition-colors',
            dragging
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50 hover:bg-muted/30',
          )}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".zip"
            className="hidden"
            onChange={handleChange}
          />
          <Upload className="mx-auto mb-3 size-10 text-muted-foreground" />
          <p className="font-medium text-foreground">
            Drop your Instagram export here
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            or click to browse — accepts .zip files only
          </p>
        </div>

        <Button
          variant="default"
          size="lg"
          className="w-full"
          onClick={() => inputRef.current?.click()}
        >
          Choose .zip file
        </Button>

        {error && (
          <p className="text-sm font-medium text-destructive">{error}</p>
        )}

        <p className="text-xs text-muted-foreground">
          Export your data from Instagram → Settings → Your activity → Download
          your information
        </p>
      </div>
    </div>
  );
}
