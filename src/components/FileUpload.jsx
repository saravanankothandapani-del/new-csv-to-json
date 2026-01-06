
import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileJson, Download, AlertCircle, FileText, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { convertCsvToJson, downloadJson, convertJsonToCsv, downloadCsv } from '@/utils/csvToJson';
import { DownloadDialog } from './DownloadDialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

export const FileUpload = () => {
  const [converting, setConverting] = useState(false);
  const [jsonData, setJsonData] = useState(null);
  const [csvData, setCsvData] = useState(null);
  const [conversionType, setConversionType] = useState('csvToJson');
  const [dialogOpen, setDialogOpen] = useState(false);

  const onDropCsv = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file', {
        icon: <AlertCircle className="h-5 w-5 text-destructive" />,
      });
      return;
    }

    setConverting(true);
    setCsvData(null);
    setJsonData(null);
    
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

  const onDropJson = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      toast.error('Please upload a JSON file', {
        icon: <AlertCircle className="h-5 w-5 text-destructive" />,
      });
      return;
    }

    setConverting(true);
    setCsvData(null);
    setJsonData(null);
    
    try {
      const result = await convertJsonToCsv(file);
      setCsvData(result);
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

  const { getRootProps: getCsvRootProps, getInputProps: getCsvInputProps, isDragActive: isCsvDragActive } = useDropzone({
    onDrop: onDropCsv,
    accept: {
      'text/csv': ['.csv'],
    },
    multiple: false,
  });

  const { getRootProps: getJsonRootProps, getInputProps: getJsonInputProps, isDragActive: isJsonDragActive } = useDropzone({
    onDrop: onDropJson,
    accept: {
      'application/json': ['.json'],
    },
    multiple: false,
  });

  const handleDownloadClick = () => {
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const handleDownload = (filename) => {
    if (conversionType === 'csvToJson' && jsonData) {
      downloadJson(jsonData, filename);
    } else if (conversionType === 'jsonToCsv' && csvData) {
      downloadCsv(csvData, filename);
    }
    toast.success('Download started');
  };

  const handleConversionTypeChange = (value) => {
    setConversionType(value);
    setJsonData(null);
    setCsvData(null);
  };

  return (
    <>
      <div className="w-full max-w-3xl mx-auto space-y-8">
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Select Conversion Type</label>
          <Select 
            value={conversionType} 
            onValueChange={handleConversionTypeChange}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select conversion type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="csvToJson">CSV to JSON</SelectItem>
              <SelectItem value="jsonToCsv">JSON to CSV</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {conversionType === 'csvToJson' && (
          <div className="space-y-8">
            <div
              {...getCsvRootProps()}
              className={`
                relative p-12 rounded-xl border-2 border-dashed transition-all duration-300
                ${isCsvDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
                hover:border-primary/50 cursor-pointer
              `}
            >
              <input {...getCsvInputProps()} />
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="p-4 rounded-full bg-primary/5">
                  <FileText className="w-8 h-8 text-primary" />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-medium">
                    {converting ? 'Converting...' : isCsvDragActive ? 'Drop your CSV file here' : 'Upload your CSV file'}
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
                      <h3 className="font-medium">JSON Preview</h3>
                    </div>
                    <Button onClick={handleDownloadClick} size="sm">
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
        )}
        
        {conversionType === 'jsonToCsv' && (
          <div className="space-y-8">
            <div
              {...getJsonRootProps()}
              className={`
                relative p-12 rounded-xl border-2 border-dashed transition-all duration-300
                ${isJsonDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
                hover:border-primary/50 cursor-pointer
              `}
            >
              <input {...getJsonInputProps()} />
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="p-4 rounded-full bg-primary/5">
                  <FileJson className="w-8 h-8 text-primary" />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-medium">
                    {converting ? 'Converting...' : isJsonDragActive ? 'Drop your JSON file here' : 'Upload your JSON file'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Drag and drop or click to select
                  </p>
                </div>
              </div>
            </div>

            {csvData && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-6 rounded-xl bg-card border shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5" />
                      <h3 className="font-medium">CSV Preview</h3>
                    </div>
                    <Button onClick={handleDownloadClick} size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Download CSV
                    </Button>
                  </div>
                  <pre dir="auto" className="p-4 rounded-lg bg-muted/50 overflow-auto max-h-96 text-sm whitespace-pre-wrap font-mono text-xs">
                    {csvData}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <DownloadDialog 
        isOpen={dialogOpen}
        onClose={handleDialogClose}
        onDownload={handleDownload}
        fileType={conversionType === 'csvToJson' ? 'json' : 'csv'}
      />
    </>
  );
};
