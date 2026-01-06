
import { useState } from 'react';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { generateFilename } from '@/utils/csvToJson';

const concepts = [
  'homecentre',
  'centrepoint',
  'babyshop',
  'max',
  'splash',
  'homebox',
  'shoemart',
  'emax'
];

const territories = [
  { name: 'UAE', code: 'ae' },
  { name: 'KSA', code: 'sa' },
  { name: 'Bahrain', code: 'bh' },
  { name: 'Kuwait', code: 'kw' },
  { name: 'Qatar', code: 'qa' },
  { name: 'India', code: 'in' },
  { name: 'Egypt', code: 'eg' },
  { name: 'Oman', code: 'om' }
];

export const DownloadDialog = ({ 
  isOpen, 
  onClose, 
  onDownload, 
  fileType 
}) => {
  const [concept, setConcept] = useState('');
  const [territory, setTerritory] = useState('');

  const handleDownload = () => {
    if (!concept || !territory) return;
    
    const filename = generateFilename(concept, territory, fileType);
    onDownload(filename);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Configure Download</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="concept">Select Concept</Label>
            <Select value={concept} onValueChange={setConcept}>
              <SelectTrigger id="concept">
                <SelectValue placeholder="Select concept" />
              </SelectTrigger>
              <SelectContent>
                {concepts.map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="territory">Select Territory</Label>
            <Select value={territory} onValueChange={setTerritory}>
              <SelectTrigger id="territory">
                <SelectValue placeholder="Select territory" />
              </SelectTrigger>
              <SelectContent>
                {territories.map(t => (
                  <SelectItem key={t.code} value={t.code}>
                    {t.name} ({t.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleDownload} disabled={!concept || !territory}>
            Download
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
