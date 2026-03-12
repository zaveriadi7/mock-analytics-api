const codeToName: Record<string, string> = {
  US: 'USA',
  CA: 'Canada',
  IN: 'India',
  GB: 'UK',
  AU: 'Australia',
  DE: 'Germany',
  BR: 'Brazil',
  FR: 'France',
  JP: 'Japan',
};

export function countryCodeToName(code: string): string {
  return codeToName[code] ?? code;
}

