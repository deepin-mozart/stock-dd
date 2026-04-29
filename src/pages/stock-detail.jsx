// @ts-ignore;
import React, { useState, useEffect } from 'react';
// @ts-ignore;
import { useToast } from '@/components/ui';
// @ts-ignore;
import { ArrowLeft, Bell, BellOff } from 'lucide-react';
// @ts-ignore;
import { cn, formatNumber, calcSafetyMargin, getSafetyMarginLabel, getTriValuation } from '@/lib/utils';

import { TabBar } from '@/components/TabBar';
import { ValuationGauge } from '@/components/ValuationGauge';
import { FinancialPanel } from '@/components/FinancialPanel';
import { DisclaimerBanner } from '@/components/DisclaimerBanner';
export default function StockDetail(props) {
  const {
    $w
  } = props;
  const {
    toast
  } = useToast();
  const params = $w.page.dataset.params;
  const stockCode = params?.code || '';
  const [stock, setStock] = useState(null);
  const [financials, setFinancials] = useState(null);
  const [valuation, setValuation] = useState(null);
  const [alertEnabled, setAlertEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (stockCode) loadStockDetail(stockCode);
  }, [stockCode]);
  const loadStockDetail = async code => {
    setLoading(true);
    try {
      const stockResult = await $w.cloud.callDataSource({
        dataSourceName: 'stock_base',
        methodName: 'wedaGetItemV2',
        params: {
          filter: {
            where: {
              $and: [{
                code: {
                  $eq: code
                }
              }]
            }
          },
          select: {
            $master: true
          }
        }
      });
      setStock(stockResult);
      const finResult = await $w.cloud.callDataSource({
        dataSourceName: 'financial_report',
        methodName: 'wedaGetItemV2',
        params: {
          filter: {
            where: {
              $and: [{
                stock_code: {
                  $eq: code
                }
              }]
            }
          },
          select: {
            $master: true
          }
        }
      });
      setFinancials(finResult);
      const configResult = await $w.cloud.callDataSource({
        dataSourceName: 'valuation_config',
        methodName: 'wedaGetItemV2',
        params: {
          filter: {
            where: {
              $and: [{
                name: {
                  $eq: 'default'
                }
              }]
            }
          },
          select: {
            $master: true
          }
        }
      });
      const config = configResult || {};
      if (finResult && finResult.fcf) {
        setValuation(getTriValuation(finResult.fcf, config.discount_rate || 0.10, config.growth_rate_mid || 0.10, config.perpetual_growth_rate || 0.03));
      }
    } catch (e) {
      toast({
        title: '加载失败',
        description: e.message || '无法加载股票详情',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  const handleToggleAlert = async () => {
    const userId = $w.auth.currentUser?.userId;
    if (!userId) {
      toast({
        title: '请先登录',
        description: '预警功能需要登录后使用'
      });
      const tcb = await $w.cloud.getCloudInstance();
      tcb.auth().toDefaultLoginPage({
        config_version: 'env',
        redirect_uri: window.location.href
      });
      return;
    }
    if (!alertEnabled) {
      try {
        await $w.cloud.callDataSource({
          dataSourceName: 'user_subscription',
          methodName: 'wedaUpsertV2',
          params: {
            filter: {
              where: {
                $and: [{
                  user_id: {
                    $eq: userId
                  }
                }]
              }
            },
            update: {
              subscribed_stocks: [stockCode]
            },
            create: {
              user_id: userId,
              openid: userId,
              member_status: 'trial',
              trial_end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
              subscribed_stocks: [stockCode]
            }
          }
        });
        setAlertEnabled(true);
        toast({
          title: '预警已开启',
          description: `当${stock?.name}股价触及低估区时将发送提醒`
        });
      } catch (e) {
        toast({
          title: '设置失败',
          description: e.message || '无法开启预警',
          variant: 'destructive'
        });
      }
    } else {
      setAlertEnabled(false);
      toast({
        title: '预警已关闭',
        description: `已停止${stock?.name}的价格预警`
      });
    }
  };
  const safetyMargin = valuation && financials ? calcSafetyMargin(valuation.median, financials.current_price) : null;
  const marginInfo = getSafetyMarginLabel(safetyMargin);
  const colorMap = {
    bullish: 'text-radar-bullish',
    bearish: 'text-radar-bearish',
    neutral: 'text-radar-neutral',
    muted: 'text-radar-muted'
  };
  return <div className="min-h-screen bg-radar-bg pb-20">
      <div className="sticky top-0 z-40 bg-radar-bg/95 backdrop-blur-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-radar-border">
          <button onClick={() => $w.utils.navigateBack()} className="p-1 text-radar-muted hover:text-radar-warmwhite transition-colors"><ArrowLeft className="w-5 h-5" /></button>
          <div className="text-center">
            <h1 className="font-display text-lg font-bold text-radar-warmwhite">{stock?.name || '股票详情'}</h1>
            <p className="text-xs text-radar-muted font-body">{stock?.code || ''} · {stock?.industry || ''}</p>
          </div>
          <button onClick={handleToggleAlert} className={cn('p-2 rounded-lg transition-all duration-300', alertEnabled ? 'bg-radar-gold/20 text-radar-gold' : 'bg-radar-surface text-radar-muted hover:text-radar-gold')}>
            {alertEnabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {loading ? <div className="px-5 py-8"><div className="skeleton h-48 w-full rounded-lg mb-6" /><div className="skeleton h-40 w-full rounded-lg mb-6" /><div className="skeleton h-32 w-full rounded-lg" /></div> : <div className="px-5 py-6 animate-fade-in">
          <DisclaimerBanner />
          <div className="bg-radar-surface rounded-lg border border-radar-border p-5 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div><p className="text-xs text-radar-muted mb-1">当前股价</p><p className="text-3xl font-display font-bold text-radar-warmwhite">¥{financials ? formatNumber(financials.current_price, 2) : '--'}</p></div>
              <div className={cn('text-right', colorMap[marginInfo.color])}><p className="text-xs text-radar-muted mb-1">安全边际</p><p className="text-xl font-display font-bold">{safetyMargin !== null ? formatNumber(safetyMargin * 100, 1) + '%' : '--'}</p><p className="text-xs mt-0.5">{marginInfo.label}</p></div>
            </div>
            <div className="relative h-8 bg-radar-bg rounded-full overflow-hidden mt-2">
              {valuation && <>
                <div className="absolute top-0 left-0 h-full bg-radar-bullish/30 rounded-l-full" style={{
              width: `${Math.min(valuation.conservative / valuation.optimistic * 100, 100)}%`
            }} />
                <div className="absolute top-0 h-full w-1 bg-radar-neutral" style={{
              left: `${Math.min(valuation.median / valuation.optimistic * 100, 100)}%`
            }} />
                <div className="absolute top-0 right-0 h-full bg-radar-bearish/30 rounded-r-full" style={{
              width: '100%'
            }} />
                {financials && <div className="absolute top-0 h-full w-0.5 bg-radar-gold" style={{
              left: `${Math.min(financials.current_price / valuation.optimistic * 100, 100)}%`
            }}><div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-radar-gold font-display font-bold whitespace-nowrap">当前价</div></div>}
              </>}
            </div>
            <div className="flex items-center justify-between mt-3 text-xs text-radar-muted font-body">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-radar-bullish/50 inline-block" />保守 ¥{valuation ? formatNumber(valuation.conservative, 2) : '--'}</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-radar-neutral/50 inline-block" />中值 ¥{valuation ? formatNumber(valuation.median, 2) : '--'}</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-radar-bearish/50 inline-block" />乐观 ¥{valuation ? formatNumber(valuation.optimistic, 2) : '--'}</span>
            </div>
          </div>
          <div className="mb-6"><ValuationGauge currentPrice={financials?.current_price} valuation={valuation} /></div>
          <FinancialPanel financials={financials} />
          <div className="bg-radar-surface rounded-lg border border-radar-border p-5 mt-6">
            <h3 className="font-display text-lg font-bold text-radar-warmwhite mb-3">K 线走势</h3>
            <div className="relative h-48 bg-radar-bg rounded-lg overflow-hidden">
              <svg viewBox="0 0 400 180" className="w-full h-full">
                {[40, 80, 120, 140].map(y => <line key={`h${y}`} x1="0" y1={y} x2="400" y2={y} stroke="#2A3A44" strokeWidth="0.5" />)}
                {[50, 100, 150, 200, 250, 300, 350].map(x => <line key={`v${x}`} x1={x} y1="0" x2={x} y2="180" stroke="#2A3A44" strokeWidth="0.5" />)}
                <polyline points="20,120 60,110 100,95 140,100 180,80 220,85 260,70 300,75 340,60 380,65" fill="none" stroke="#D4A843" strokeWidth="2" />
                {valuation && <>
                  <line x1="0" y1="130" x2="400" y2="130" stroke="#22C55E" strokeWidth="1.5" strokeDasharray="4,4" /><text x="385" y="128" fill="#22C55E" fontSize="10">保守</text>
                  <line x1="0" y1="90" x2="400" y2="90" stroke="#EAB308" strokeWidth="1.5" strokeDasharray="4,4" /><text x="385" y="88" fill="#EAB308" fontSize="10">中值</text>
                  <line x1="0" y1="50" x2="400" y2="50" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="4,4" /><text x="385" y="48" fill="#EF4444" fontSize="10">乐观</text>
                </>}
                {[80, 60, 90, 70, 100, 85, 110, 95, 120, 105].map((h, i) => <rect key={`vol${i}`} x={20 + i * 36} y={160 - h * 0.2} width="20" height={h * 0.2} fill={i % 2 === 0 ? "#22C55E" : "#EF4444"} opacity="0.5" />)}
              </svg>
            </div>
            <p className="text-xs text-radar-muted font-body mt-2">主图：K 线与估值标记线 · 副图：成交量</p>
          </div>
          <button onClick={() => {
        $w.utils.navigateTo({
          pageId: 'calculator',
          params: {
            code: stockCode
          }
        });
      }} className="w-full bg-radar-gold text-radar-bg font-display font-bold text-sm py-3 rounded-lg hover:brightness-110 transition-all duration-300 mt-6">自定义估值参数 →</button>
        </div>}
      <TabBar activeTab="stock-detail" onNavigate={pageId => $w.utils.navigateTo({
      pageId
    })} />
    </div>;
}