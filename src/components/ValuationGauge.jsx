// @ts-ignore;
import React from 'react';
// @ts-ignore;
import { cn, formatNumber, calcSafetyMargin, getSafetyMarginLabel } from '@/lib/utils';

export function ValuationGauge({
  currentPrice,
  valuation,
  className
}) {
  const safetyMargin = calcSafetyMargin(valuation?.median, currentPrice);
  const marginInfo = getSafetyMarginLabel(safetyMargin);
  const colorMap = {
    bullish: {
      bg: 'bg-radar-bullish/20',
      border: 'border-radar-bullish',
      text: 'text-radar-bullish',
      fill: 'bg-radar-bullish'
    },
    bearish: {
      bg: 'bg-radar-bearish/20',
      border: 'border-radar-bearish',
      text: 'text-radar-bearish',
      fill: 'bg-radar-bearish'
    },
    neutral: {
      bg: 'bg-radar-neutral/20',
      border: 'border-radar-neutral',
      text: 'text-radar-neutral',
      fill: 'bg-radar-neutral'
    },
    muted: {
      bg: 'bg-radar-muted/20',
      border: 'border-radar-muted',
      text: 'text-radar-muted',
      fill: 'bg-radar-muted'
    }
  };
  const colors = colorMap[marginInfo.color] || colorMap.muted;
  const gaugePercent = safetyMargin !== null ? Math.min(Math.max((safetyMargin + 0.5) * 100, 0), 100) : 50;
  return <div className={cn('bg-radar-surface rounded-lg border border-radar-border p-5', className)}>
      <h3 className="font-display text-lg font-bold text-radar-warmwhite mb-4">安全边际</h3>

      <div className="relative h-3 bg-radar-bg rounded-full overflow-hidden mb-4">
        <div className={cn('absolute top-0 left-0 h-full rounded-full transition-all duration-500', colors.fill)} style={{
        width: `${gaugePercent}%`
      }} />
        {/* 保守估值线 */}
        <div className="absolute top-0 h-full w-0.5 bg-radar-bullish/80" style={{
        left: '25%'
      }} />
        {/* 中值估值线 */}
        <div className="absolute top-0 h-full w-0.5 bg-radar-neutral/80" style={{
        left: '50%'
      }} />
        {/* 乐观估值线 */}
        <div className="absolute top-0 h-full w-0.5 bg-radar-bearish/80" style={{
        left: '75%'
      }} />
      </div>

      <div className="flex items-center justify-between mb-4">
        <span className={cn('text-2xl font-display font-bold', colors.text)}>
          {safetyMargin !== null ? formatNumber(safetyMargin * 100, 1) + '%' : '--'}
        </span>
        <span className={cn('text-sm font-body px-3 py-1 rounded-full border', colors.border, colors.text)}>
          {marginInfo.label}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="text-center">
          <p className="text-xs text-radar-bullish mb-1">保守估值</p>
          <p className="text-sm font-display font-bold text-radar-warmwhite">
            ¥{valuation ? formatNumber(valuation.conservative, 2) : '--'}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-radar-neutral mb-1">中值估值</p>
          <p className="text-sm font-display font-bold text-radar-gold">
            ¥{valuation ? formatNumber(valuation.median, 2) : '--'}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-radar-bearish mb-1">乐观估值</p>
          <p className="text-sm font-display font-bold text-radar-warmwhite">
            ¥{valuation ? formatNumber(valuation.optimistic, 2) : '--'}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-radar-border flex items-center justify-between">
        <span className="text-xs text-radar-muted">当前股价</span>
        <span className="text-sm font-display font-bold text-radar-warmwhite">¥{formatNumber(currentPrice, 2)}</span>
      </div>
    </div>;
}
export default ValuationGauge;