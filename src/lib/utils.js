import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num, digits = 2) {
  if (num === null || num === undefined || isNaN(num)) return '--';
  return Number(num).toFixed(digits);
}

export function getTriValuation(fcf, discountRate, midGrowthRate, perpetualGrowthRate) {
  const dr = discountRate || 0.10;
  const mgr = midGrowthRate || 0.10;
  const pgr = perpetualGrowthRate || 0.03;
  const conservativeGrowth = mgr * 0.7;
  const optimisticGrowth = mgr * 1.3;
  const conservativeValue = fcf * (1 + conservativeGrowth) / (dr - pgr);
  const medianValue = fcf * (1 + mgr) / (dr - pgr);
  const optimisticValue = fcf * (1 + optimisticGrowth) / (dr - pgr);
  return {
    conservative: Math.round(conservativeValue * 100) / 100,
    median: Math.round(medianValue * 100) / 100,
    optimistic: Math.round(optimisticValue * 100) / 100
  };
}

export function calcSafetyMargin(intrinsicValue, currentPrice) {
  if (!intrinsicValue || !currentPrice || currentPrice === 0) return null;
  return (intrinsicValue - currentPrice) / intrinsicValue;
}

export function getSafetyMarginLabel(safetyMargin) {
  if (safetyMargin === null || safetyMargin === undefined) {
    return { label: '数据不足', color: 'muted' };
  }
  if (safetyMargin > 0.2) {
    return { label: '低估 / 买入区', color: 'bullish' };
  }
  if (safetyMargin > 0) {
    return { label: '合理偏低', color: 'neutral' };
  }
  if (safetyMargin > -0.2) {
    return { label: '估值合理', color: 'neutral' };
  }
  if (safetyMargin > -0.5) {
    return { label: '偏高 / 警告区', color: 'bearish' };
  }
  return { label: '严重高估 / 超买区', color: 'bearish' };
}