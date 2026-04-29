// @ts-ignore;
import React, { useState } from 'react';
// @ts-ignore;
import { cn, formatNumber, formatPercent, formatLargeNumber } from '@/lib/utils';
// @ts-ignore;
import { ChevronDown, ChevronUp } from 'lucide-react';

export function FinancialPanel({
  financials,
  className
}) {
  const [expanded, setExpanded] = useState(false);
  if (!financials) {
    return <div className={cn('bg-radar-surface rounded-lg border border-radar-border p-5', className)}>
        <p className="text-radar-muted text-sm font-body">暂无财务数据</p>
      </div>;
  }
  const mainMetrics = [{
    label: '每股收益(EPS)',
    value: formatNumber(financials.eps, 2),
    unit: '元'
  }, {
    label: '净资产收益率(ROE)',
    value: formatPercent(financials.roe, 1),
    unit: ''
  }, {
    label: '自由现金流(FCF)',
    value: formatNumber(financials.fcf, 1),
    unit: '亿'
  }, {
    label: '市盈率(PE)',
    value: formatNumber(financials.pe_ratio, 1),
    unit: '倍'
  }];
  const detailMetrics = [{
    label: '营业收入',
    value: formatLargeNumber(financials.revenue),
    unit: ''
  }, {
    label: '净利润',
    value: formatLargeNumber(financials.net_profit),
    unit: ''
  }, {
    label: '毛利率',
    value: formatPercent(financials.gross_margin, 1),
    unit: ''
  }, {
    label: '资产负债率',
    value: formatPercent(financials.debt_ratio, 1),
    unit: ''
  }, {
    label: '市净率(PB)',
    value: formatNumber(financials.pb_ratio, 1),
    unit: '倍'
  }];
  return <div className={cn('bg-radar-surface rounded-lg border border-radar-border overflow-hidden', className)}>
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-bold text-radar-warmwhite">财务指标</h3>
          <span className="text-xs text-radar-muted font-body">
            数据源自最近一次{financials.report_type || '季度'}报 · {financials.report_date || ''}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-2">
          {mainMetrics.map(metric => <div key={metric.label} className="bg-radar-bg/50 rounded-lg p-3">
              <p className="text-xs text-radar-muted mb-1">{metric.label}</p>
              <p className="text-lg font-display font-bold text-radar-gold">
                {metric.value}<span className="text-xs text-radar-muted ml-1">{metric.unit}</span>
              </p>
            </div>)}
        </div>
      </div>

      <button onClick={() => setExpanded(!expanded)} className="w-full flex items-center justify-center py-2 text-xs text-radar-muted hover:text-radar-gold transition-colors border-t border-radar-border">
        {expanded ? <ChevronUp className="w-4 h-4 mr-1" /> : <ChevronDown className="w-4 h-4 mr-1" />}
        {expanded ? '收起详情' : '展开详情'}
      </button>

      {expanded && <div className="px-5 pb-5 animate-fade-in">
          <div className="grid grid-cols-2 gap-3">
            {detailMetrics.map(metric => <div key={metric.label} className="flex items-center justify-between py-2 border-b border-radar-border/50">
                <span className="text-xs text-radar-muted">{metric.label}</span>
                <span className="text-sm font-body font-semibold text-radar-warmwhite">
                  {metric.value}{metric.unit}
                </span>
              </div>)}
          </div>
        </div>}
    </div>;
}
export default FinancialPanel;