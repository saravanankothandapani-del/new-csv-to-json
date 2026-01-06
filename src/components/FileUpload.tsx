
import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileJson, Download, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { convertCsvToJson, downloadJson } from '@/utils/csvToJson';

export const FileUpload = () => {
  const [converting, setConverting] = useState(false);
  const [jsonData, setJsonData] = useState<any>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file', {
        icon: <AlertCircle className="h-5 w-5 text-destructive" />,
      });
      return;
    }

    setConverting(true);
    try {
      const result = await convertCsvToJson(file);
      setJsonData(result);
      toast.success('File converted successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to convert file', {
        icon: <AlertCircle className="h-5 w-5 text-destructive" />,
        duration: 5000,
      });
      console.error(error);
    } finally {
      setConverting(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
    },
    multiple: false,
  });

  const handleDownload = () => {
    if (!jsonData) return;
    downloadJson(jsonData);
    toast.success('Download started');
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      <div
        {...getRootProps()}
        className={`
          relative p-12 rounded-xl border-2 border-dashed transition-all duration-300
          ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
          hover:border-primary/50 cursor-pointer
        `}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="p-4 rounded-full bg-primary/5">
            <Upload className="w-8 h-8 text-primary" />
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-lg font-medium">
              {converting ? 'Converting...' : isDragActive ? 'Drop your CSV file here' : 'Upload your CSV file'}
            </h3>
            <p className="text-sm text-muted-foreground">
              Drag and drop or click to select
            </p>
          </div>
        </div>
      </div>

      {jsonData && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="p-6 rounded-xl bg-card border shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <FileJson className="w-5 h-5" />
                <h3 className="font-medium">Preview</h3>
              </div>
              <Button onClick={handleDownload} size="sm">
                <Download className="w-4 h-4 mr-2" />
                Download JSON
              </Button>
            </div>
            <pre className="p-4 rounded-lg bg-muted/50 overflow-auto max-h-96 text-sm">
              {JSON.stringify(jsonData, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
