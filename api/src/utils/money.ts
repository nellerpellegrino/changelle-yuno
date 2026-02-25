export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateVatAmount(netAmount: number, vatRate: number): number {
  return round2(netAmount * vatRate / 100);
}

export function calculateGrossTotal(netAmount: number, vatAmount: number): number {
  return round2(netAmount + vatAmount);
}
