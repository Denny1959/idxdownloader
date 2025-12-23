"use client";

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Loader2, FileJson, RefreshCw, Server, Terminal } from 'lucide-react';
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Mock data representing IDX format
const mockIdxData = [
  { id: 1, name: 'Project-Alpha-Spec.docx', type: 'document', size: '1.2MB', date: '2023-10-26' },
  { id: 2, name: 'UI-Mockups.fig', type: 'design', size: '12.5MB', date: '2023-10-25' },
  { id: 3, name: 'Backend-Schema.sql', type: 'database', size: '850KB', date: '2023-10-24' },
  { id: 4, name: 'Deployment-Script.sh', type: 'script', size: '15KB', date: '2023-10-27' },
];

export function Downloader() {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [jsonData, setJsonData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progressText, setProgressText] = useState('');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading && progress < 100) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          const newProgress = prev + 1;
          if (newProgress < 30) {
            setProgressText('Connecting to IDX server...');
          } else if (newProgress < 70) {
            setProgressText('Transforming data...');
          } else {
            setProgressText('Finalizing...');
          }
          return newProgress;
        });
      }, 15);
    }
    return () => clearInterval(interval);
  }, [isLoading, progress]);

  const handleFetchData = async () => {
    setIsLoading(true);
    setError(null);
    setJsonData(null);
    setProgress(0);

    try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        const transformedData = JSON.stringify(mockIdxData, null, 2);
        setJsonData(transformedData);
    } catch (err) {
      setError("Failed to fetch or transform data. Please try again.");
      setProgress(0);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!jsonData) return;
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'project-idx-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const handleReset = () => {
    setIsLoading(false);
    setError(null);
    setJsonData(null);
    setProgress(0);
    setProgressText('');
  };

  return (
    <Card className="w-full max-w-2xl shadow-lg rounded-xl">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary text-primary-foreground rounded-full p-3 w-fit mb-4">
            <Server className="h-8 w-8" />
        </div>
        <CardTitle className="text-3xl font-headline">IdxDownloader</CardTitle>
        <CardDescription>Retrieve data from Project IDX, transform it to JSON, and download it with ease.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 min-h-[220px] flex flex-col justify-center px-4 md:px-6">
        {error && (
            <Alert variant="destructive">
                <Terminal className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        {(isLoading || (progress > 0 && !jsonData)) && (
          <div className="space-y-2 text-center">
            <p className="text-sm text-muted-foreground">
                {progressText}
            </p>
            <Progress value={progress} className="w-full" />
          </div>
        )}

        {jsonData && !isLoading && (
            <div className="space-y-4 animate-in fade-in-50 duration-500">
                <h3 className="text-lg font-semibold flex items-center gap-2 text-primary"><FileJson className="h-5 w-5" /> Transformed JSON Data</h3>
                <div className="bg-muted/50 rounded-md p-4 max-h-60 overflow-auto border">
                    <pre className="text-sm text-muted-foreground font-code whitespace-pre-wrap"><code>{jsonData}</code></pre>
                </div>
            </div>
        )}
        
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row justify-center gap-4 py-6">
        {!jsonData && !isLoading ? (
            <Button onClick={handleFetchData} disabled={isLoading} className="w-full sm:w-48">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                Fetch Data
            </Button>
        ) : null}
        {jsonData && !isLoading ? (
            <>
                <Button onClick={handleReset} variant="outline" className="w-full sm:w-48">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reset
                </Button>
                <Button onClick={handleDownload} className="w-full sm:w-48">
                    <Download className="mr-2 h-4 w-4" />
                    Download JSON
                </Button>
            </>
        ) : null}
        {isLoading ? (
             <Button disabled className="w-full sm:w-48">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
            </Button>
        ) : null}
      </CardFooter>
    </Card>
  );
}
