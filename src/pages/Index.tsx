
import { FileUpload } from '@/components/FileUpload';

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-12 bg-background">
      <div className="text-center space-y-4 mb-12">
        <div className="inline-flex px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-2">
          CSV to JSON
        </div>
        <h1 className="text-4xl font-bold tracking-tight">
          Convert CSV to JSON
        </h1>
        <p className="text-muted-foreground max-w-[42rem] mx-auto">
          Upload your CSV file and get a beautifully formatted JSON file in return. Drag and drop or click to select your file.
        </p>
      </div>
      <FileUpload />
    </div>
  );
};

export default Index;
