
import { FileUpload } from '@/components/FileUpload';

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-12 bg-background">
      <div className="text-center space-y-4 mb-12 max-w-2xl mx-auto">
        <div className="inline-flex px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-2">
          Format Converter
        </div>
        <h1 className="text-4xl font-bold tracking-tight">
          CSV ↔ JSON Converter
        </h1>
        <p className="text-muted-foreground">
          Upload your file and get it converted to the desired format. Supports both CSV to JSON and JSON to CSV conversion with custom naming options.
        </p>
      </div>
      <div className="w-full max-w-4xl mx-auto rounded-xl border bg-card shadow-sm p-6">
        <FileUpload />
      </div>
    </div>
  );
};

export default Index;
