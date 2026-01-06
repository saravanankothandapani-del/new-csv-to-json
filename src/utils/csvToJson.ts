
import { parse } from 'csv-parse/browser/esm/sync';

type RequiredFields = {
  mainCategoryId: string;
  Cid: string;
  title_ar: string;
  title_en: string;
  img_link: string;
  Position: string;
  Link: string;
  Display: string;
};

export const convertCsvToJson = async (file: File): Promise<any> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const csvContent = event.target?.result as string;
        const records = parse(csvContent, {
          columns: true,
          skip_empty_lines: true
        });

        // Validate each row before processing
        records.forEach((row: Partial<RequiredFields>, index: number) => {
          const requiredFields: (keyof RequiredFields)[] = [
            'mainCategoryId',
            'Cid',
            'title_ar',
            'title_en',
            'img_link',
            'Position',
            'Link',
            'Display'
          ];

          for (const field of requiredFields) {
            if (!row[field]?.trim()) {
              throw new Error(`Row ${index + 1} is missing required field: ${field}`);
            }
          }
        });

        // Check for consistent Display values within each mainCategoryId
        const displayValuesByCategory: Record<string, Set<string>> = {};
        records.forEach((row: RequiredFields, index: number) => {
          const mainCategory = row.mainCategoryId.trim();
          const displayValue = row.Display.toLowerCase();
          
          if (!displayValuesByCategory[mainCategory]) {
            displayValuesByCategory[mainCategory] = new Set();
          }
          displayValuesByCategory[mainCategory].add(displayValue);

          if (displayValuesByCategory[mainCategory].size > 1) {
            throw new Error(`Inconsistent 'Display' values found for mainCategoryId '${mainCategory}'. All rows with the same mainCategoryId must have the same Display value.`);
          }
        });

        const jsonOutput: Record<string, any> = {};

        records.forEach((row: RequiredFields) => {
          const mainCategory = row.mainCategoryId.trim();

          if (!jsonOutput[mainCategory]) {
            jsonOutput[mainCategory] = {
              'visual-nav': [],
              'display': row.Display.toLowerCase() === 'true',
            };
          }

          const title = {
            'ar': row.title_ar.trim(),
            'en': row.title_en.trim()
          };

          const entry = {
            'cid': row.Cid.trim(),
            'title': title,
            'img': row.img_link.trim(),
            'position': parseInt(row.Position, 10),
            'link': row.Link.trim()
          };

          jsonOutput[mainCategory]['visual-nav'].push(entry);
        });

        resolve(jsonOutput);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};

export const downloadJson = (data: any, filename: string = 'converted.json') => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
