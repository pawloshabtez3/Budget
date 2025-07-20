
export const formatCurrency = (amount: number, abbreviated: boolean = false): string => {
  if (abbreviated && Math.abs(amount) >= 1000) {
    const absAmount = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    
    if (absAmount >= 1000000) {
      return `${sign}$${(absAmount / 1000000).toFixed(1)}M`;
    } else if (absAmount >= 1000) {
      return `${sign}$${(absAmount / 1000).toFixed(1)}K`;
    }
  }
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: abbreviated ? 0 : 2,
    maximumFractionDigits: abbreviated ? 0 : 2,
  }).format(amount);
};
  