
import { BusinessCard } from '../types';

export const parseOCRText = (text: string): Partial<BusinessCard> => {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  
  // RegEx Patterns
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i;
  const phoneRegex = /(\+?[\d\-\s()]{7,15})/g;
  const websiteRegex = /(https?:\/\/)?(www\.)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}/i;
  const addressKeywords = /street|st\.|road|rd\.|avenue|ave|building|bldg|floor|fl\.|city|state|zip|india|usa|uk/i;

  let email = '';
  let website = '';
  const phones: string[] = [];
  let addressLines: string[] = [];
  let potentialNames: string[] = [];

  text.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;

    // Email
    const emailMatch = trimmed.match(emailRegex);
    if (emailMatch && !email) email = emailMatch[0];

    // Website
    const webMatch = trimmed.match(websiteRegex);
    if (webMatch && !website) website = webMatch[0];

    // Phones
    const phoneMatches = trimmed.match(phoneRegex);
    if (phoneMatches) {
      phoneMatches.forEach(p => {
        const clean = p.trim();
        if (clean.replace(/\D/g, '').length >= 7) phones.push(clean);
      });
    }

    // Address Detection
    if (addressKeywords.test(trimmed)) {
      addressLines.push(trimmed);
    } else {
      potentialNames.push(trimmed);
    }
  });

  // Heuristics
  // Usually company name is one of the first lines
  const companyName = potentialNames[0] || '';
  const contactPerson = potentialNames[1] || '';
  const phoneNumber = phones[0] || '';
  const address = addressLines.join(', ');

  // Nature of work - usually short descriptions like "Web Development" or "Consultancy"
  // Try to find a line that's not a name/phone/etc
  const natureOfWork = potentialNames.find(n => n.length > 10 && n !== companyName && n !== contactPerson) || '';

  return {
    companyName,
    contactPerson,
    phoneNumber,
    email,
    website,
    address,
    natureOfWork
  };
};
