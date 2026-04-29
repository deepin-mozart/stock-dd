// @ts-ignore;
import React from 'react';
// @ts-ignore;
import { TrendingUp, TrendingDown, Minus, Star } from 'lucide-react';
// @ts-ignore;
import { cn, formatNumber, formatPercent, getSafetyMarginLabel } from '@/lib/utils';

export function StockCard({
  stock,
  financials,
  valuation,
  onClick,
  onStar,
  className
}) {
  const currentPrice = financials?.current_price || stock?.current_price || 0;
  const priceChange = stock?.price_change || 0;
  const priceChangePercent = stock?.price_change_percent || 0;
  const isUp = priceChange > 0;
  const isDown = priceChange < 0;
  const safetyMargin = valuation ? (valuation.median - currentPrice) / valuation.median : null;
  const marginInfo = getSafetyMarginLabel(safetyMargin);
  const colorMap = {
    bullish: 'text-radar-bullish',
    bearish: 'text-radar-bearish',
    neutral: 'text-radar-neutral',
    muted: 'text-radar-muted'
  };
  return <div onClick={() => onClick && onClick(stock)} className={cn('group relative bg-radar-surface rounded-lg border border-radar-border p-4 cursor-pointer', 'transition-all duration-300 hover:border-radar-gold/50 hover:shadow-lg hover:shadow-radar-gold/5', className)}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-display text-lg font-bold text-radar-warmwhite group-hover:text-radar-gold transition-colors">
            {stock?.name || '未知'}
          </h3>
          <p className="text-xs text-radar-muted font-body mt-0.5">
            {stock?.code || ''} · {stock?.industry || '未知行业'}
          </p>
        </div>
        <button onClick={e => {
        e.stopPropagation();
        onStar && onStar(stock);
      }} className="p-1 transition-colors hover:text-radar-gold">
          <Star className={cn('w-5 h-5', stock?.starred ? 'text-radar-gold fill-radar-gold' : 'text-radar-muted')} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-radar-muted mb-1">当前价格</p>
          <p className="text-xl font-display font-bold text-radar-warmwhite">
            ¥{formatNumber(currentPrice, 2)}
          </p>
          <div className={cn('flex items-center gap-1 text-sm mt-1', isUp ? 'text-radar-bullish' : isDown ? 'text-radar-bearish' : 'text-radar-muted')}>
            {isUp ? <TrendingUp className="w-4 h-4" /> : isDown ? <TrendingDown className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
            <span>{isUp ? '+' : ''}{formatNumber(priceChange, 2)} ({isUp ? '+' : ''}{formatPercent(priceChangePercent)})
            </span>
          </div>
        </div>
        <div>
          <p className="text-xs text-radar-muted mb-1">内在价值</p>
          <p className="text-lg font-display font-bold text-radar-gold">
            ¥{valuation ? formatNumber(valuation.median, 2) : '--'}
          </p>
          {safetyMargin !== null && <p className={cn('text-sm mt-1', colorMap[marginInfo.color])}>
              {marginInfo.label}
            </p>}
        </div>
      </div>

      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-radar-border">
        <div className="flex-1">
          <span className="text-xs text-radar-muted">PE</span>
          <span className="ml-1 text-sm text-radar-warmwhite">{financials?.pe_ratio ? formatNumber(financials.pe_ratio, 1) : '--'}</span>
        </div>
        <div className="flex-1">
          <span className="text-xs text-radar-muted">ROE</span>
          <span className="ml-1 text-sm text-radar-warmwhite">{financials?.roe ? formatPercent(financials.roe, 1) : '--'}</span>
        </div>
        <div className="flex-1">
          <span className="text-xs text-radar-muted">FCF</span>
          <span className="ml-1 text-sm text-radar-warmwhite">{financials?.fcf ? formatNumber(financials.fcf, 1) + '亿' : '--'}</span>
        </div>
      </div>
    </div>;
}
export default StockCard;