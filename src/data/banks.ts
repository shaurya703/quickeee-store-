export interface Bank {
  code: string;
  name: string;
  short: string;
}

export const POPULAR_BANKS: Bank[] = [
  { code: "HDFC", name: "HDFC Bank", short: "HDFC" },
  { code: "ICIC", name: "ICICI Bank", short: "ICICI" },
  { code: "SBIN", name: "State Bank of India", short: "SBI" },
  { code: "UTIB", name: "Axis Bank", short: "Axis" },
  { code: "KKBK", name: "Kotak Mahindra Bank", short: "Kotak" },
  { code: "YESB", name: "Yes Bank", short: "Yes" },
];

export const ALL_BANKS: Bank[] = [
  ...POPULAR_BANKS,
  { code: "BARB", name: "Bank of Baroda", short: "BoB" },
  { code: "PUNB", name: "Punjab National Bank", short: "PNB" },
  { code: "CNRB", name: "Canara Bank", short: "Canara" },
  { code: "UBIN", name: "Union Bank of India", short: "Union" },
  { code: "BKID", name: "Bank of India", short: "BOI" },
  { code: "IDIB", name: "Indian Bank", short: "Indian" },
  { code: "IOBA", name: "Indian Overseas Bank", short: "IOB" },
  { code: "INDB", name: "IndusInd Bank", short: "IndusInd" },
  { code: "IDFB", name: "IDFC FIRST Bank", short: "IDFC" },
  { code: "FDRL", name: "Federal Bank", short: "Federal" },
  { code: "KARB", name: "Karnataka Bank", short: "KBL" },
  { code: "RATN", name: "RBL Bank", short: "RBL" },
  { code: "AUBL", name: "AU Small Finance Bank", short: "AU" },
  { code: "FAILBANK", name: "Test Bank (always times out)", short: "Test" },
].sort((a, b) => a.name.localeCompare(b.name));
