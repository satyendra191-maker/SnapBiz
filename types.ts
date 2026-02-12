
export interface BusinessCard {
  id: string;
  companyName: string;
  contactPerson: string;
  address: string;
  phoneNumber: string;
  email: string;
  website: string;
  natureOfWork: string;
  scannedAt: string;
}

export type AppView = 'DASHBOARD' | 'CAMERA' | 'PROCESSING' | 'EDIT' | 'LIST';

export interface ScanResult {
  rawText: string;
  parsedData: Partial<BusinessCard>;
}
