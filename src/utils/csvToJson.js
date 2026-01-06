
import { parse } from 'csv-parse/browser/esm/sync';

export const convertCsvToJson = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const csvContent = event.target?.result;
        const records = parse(csvContent, {
          columns: true,
          skip_empty_lines: true
        });

        // Validate each row before processing
        const errors = [];
        const duplicateCheck = new Set();
        
        records.forEach((row, index) => {
          const requiredFields = [
            'mainCategoryId',
            'Cid',
            'title_ar',
            'title_en',
            'img_link',
            'Position',
            'Link',
            'Display'
          ];
          
          // Check for empty cells
          for (const field of requiredFields) {
            if (!row[field]?.trim()) {
              errors.push(`Row ${index + 1} is missing required field: ${field}`);
            }
          }
          
          // Check position > 0
          if (parseInt(row.Position, 10) <= 0) {
            errors.push(`Row ${index + 1} has invalid Position value: Position must be greater than 0`);
          }
          
          // Check for duplicate rows
          const rowString = JSON.stringify(row);
          if (duplicateCheck.has(rowString)) {
            errors.push(`Row ${index + 1} is a duplicate`);
          } else {
            duplicateCheck.add(rowString);
          }
        });

        // Check for consistent Display values within each mainCategoryId
        const displayValuesByCategory = {};
        records.forEach((row, index) => {
          const mainCategory = row.mainCategoryId.trim();
          const displayValue = row.Display.toLowerCase();
          
          if (!displayValuesByCategory[mainCategory]) {
            displayValuesByCategory[mainCategory] = {
              value: displayValue,
              rows: [index + 1]
            };
          } else if (displayValuesByCategory[mainCategory].value !== displayValue) {
            displayValuesByCategory[mainCategory].rows.push(index + 1);
          }
        });

        // Add display value inconsistency errors
        for (const category in displayValuesByCategory) {
          if (displayValuesByCategory[category].rows.length > 1) {
            errors.push(`Inconsistent 'Display' values found for mainCategoryId '${category}'. Affected rows: ${displayValuesByCategory[category].rows.join(', ')}`);
          }
        }

        if (errors.length > 0) {
          throw new Error('Validation errors:\n' + errors.join('\n'));
        }

        const jsonOutput = {};

        records.forEach((row) => {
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

export const downloadJson = (data, filename = 'converted.json') => {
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

export const convertJsonToCsv = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const jsonContent = JSON.parse(event.target?.result);
        const csvRows = [];
        
        // Add CSV header
        const header = [
          'mainCategoryId',
          'Cid',
          'title_ar',
          'title_en',
          'img_link',
          'Position',
          'Link',
          'Display'
        ];
        csvRows.push(header.join(','));
        
        // Process JSON to CSV
        Object.keys(jsonContent).forEach(mainCategoryId => {
          const categoryData = jsonContent[mainCategoryId];
          const display = categoryData.display ? 'true' : 'false';
          
          categoryData['visual-nav'].forEach(item => {
            const row = [
              mainCategoryId,
              item.cid,
              item.title.ar,
              item.title.en,
              item.img,
              item.position,
              item.link,
              display
            ].map(value => {
              // Escape commas and quotes
              const stringValue = String(value);
              if (stringValue.includes(',') || stringValue.includes('"')) {
                return `"${stringValue.replace(/"/g, '""')}"`;
              }
              return stringValue;
            });
            
            csvRows.push(row.join(','));
          });
        });
        
        resolve(csvRows.join('\n'));
      } catch (error) {
        reject(new Error(`Failed to convert JSON to CSV: ${error.message}`));
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};

export const downloadCsv = (data, filename = 'converted.csv') => {
  // Add BOM (Byte Order Mark) to ensure UTF-8 encoding is recognized
  const bomPrefix = '\uFEFF'; // BOM for UTF-8
  const blob = new Blob([bomPrefix + data], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const generateFilename = (conceptName, territoryCode, fileType) => {
  if (fileType === 'json') {
    return `merchandisableCategories_${conceptName}_${territoryCode}.json`;
  } else {
    return `merchandisableCategories_${conceptName}_${territoryCode}.csv`;
  }
};
