// @ts-ignore;
import React, { useState, useEffect } from 'react';
// @ts-ignore;
import { useToast, Form, FormField, FormItem, FormLabel, FormControl, FormMessage, Input, Button } from '@/components/ui';
// @ts-ignore;
import { ArrowLeft, RefreshCw } from 'lucide-react';
// @ts-ignore;
import { cn, formatNumber, getTriValuation } from '@/lib/utils';

import { useForm } from 'react-hook-form';
import { TabBar } from '@/components/TabBar';
import { DisclaimerBanner } from '@/components/DisclaimerBanner';
export default function Calculator(props) {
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
  const [valuationResult, setValuationResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const form = useForm({
    defaultValues: {
      fcf: '',
      discountRate: '10',
      growthRate: '10',
      perpetualRate: '3'
    }
  });
  useEffect(() => {
    loadData();
  }, [stockCode]);
  const loadData = async () => {
    if (!stockCode) return;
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
                  $eq: stockCode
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
                  $eq: stockCode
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
      if (finResult) form.setValue('fcf', String(finResult.fcf || ''));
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
      form.setValue('discountRate', String((config.discount_rate || 0.10) * 100));
      form.setValue('growthRate', String((config.growth_rate_mid || 0.10) * 100));
      form.setValue('perpetualRate', String((config.perpetual_growth_rate || 0.03) * 100));
    } catch (e) {
      toast({
        title: '加载失败',
        description: e.message || '无法加载数据',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  const handleCalculate = async data => {
    const fcf = Number(data.fcf);
    const discountRate = Number(data.discountRate) / 100;
    const growthRate = Number(data.growthRate) / 100;
    const perpetualRate = Number(data.perpetualRate) / 100;
    if (!fcf || fcf <= 0) {
      toast({
        title: '参数错误',
        description: '自由现金流必须大于0',
        variant: 'destructive'
      });
      return;
    }
    if (discountRate <= perpetualRate) {
      toast({
        title: '参数错误',
        description: '折现率必须大于永续增长率',
        variant: 'destructive'
      });
      return;
    }
    setCalculating(true);
    try {
      const result = getTriValuation(fcf, discountRate, growthRate, perpetualRate);
      setValuationResult(result);
      const aiResult = await $w.cloud.callFunction({
        name: 'ai-text-gen',
        data: {
          action: 'generate',
          prompt: `作为专业价值投资分析师，请根据以下数据简要分析${stock?.name}(${stock?.code})的估值情况：\n自由现金流: ${fcf}亿\n折现率: ${formatNumber(discountRate * 100, 1)}%\n增长率: ${formatNumber(growthRate * 100, 1)}%\n永续增长率: ${formatNumber(perpetualRate * 100, 1)}%\n保守估值: ${formatNumber(result.conservative, 2)}元\n中值估值: ${formatNumber(result.median, 2)}元\n乐观估值: ${formatNumber(result.optimistic, 2)}元\n当前股价: ${formatNumber(financials?.current_price, 2)}元\n请给出50字以内的核心观点。`
        }
      });
      if (aiResult?.result?.success && aiResult.result.text) {
        toast({
          title: 'AI 分析',
          description: aiResult.result.text
        });
      }
    } catch (e) {
      toast({
        title: '计算失败',
        description: e.message || '估值计算出错',
        variant: 'destructive'
      });
    } finally {
      setCalculating(false);
    }
  };
  return <div className="min-h-screen bg-radar-bg pb-20">
      <div className="sticky top-0 z-40 bg-radar-bg/95 backdrop-blur-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-radar-border">
          <button onClick={() => $w.utils.navigateBack()} className="p-1 text-radar-muted hover:text-radar-warmwhite transition-colors"><ArrowLeft className="w-5 h-5" /></button>
          <h1 className="font-display text-lg font-bold text-radar-warmwhite">估值计算器</h1>
          <div className="w-5" />
        </div>
      </div>
      {loading ? <div className="px-5 py-8"><div className="skeleton h-10 w-full rounded-lg mb-4" /><div className="skeleton h-10 w-full rounded-lg mb-4" /><div className="skeleton h-10 w-full rounded-lg mb-4" /></div> : <div className="px-5 py-6 animate-fade-in">
          <DisclaimerBanner />
          {stock && <div className="bg-radar-surface rounded-lg border border-radar-border p-4 mb-6">
              <div className="flex items-center justify-between">
                <div><h2 className="font-display text-lg font-bold text-radar-warmwhite">{stock.name}</h2><p className="text-xs text-radar-muted font-body mt-0.5">{stock.code} · {stock.industry}</p></div>
                <div className="text-right"><p className="text-xs text-radar-muted">当前价格</p><p className="text-xl font-display font-bold text-radar-warmwhite">¥{financials ? formatNumber(financials.current_price, 2) : '--'}</p></div>
              </div>
            </div>}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleCalculate)} className="space-y-5">
              <FormField control={form.control} name="fcf" render={({
            field
          }) => <FormItem><FormLabel className="text-xs text-radar-muted font-body">自由现金流 (亿元)</FormLabel><FormControl><Input type="number" step="0.1" placeholder="请输入自由现金流" className="bg-radar-surface border-radar-border text-radar-warmwhite font-body" {...field} /></FormControl><FormMessage /></FormItem>} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="discountRate" render={({
              field
            }) => <FormItem><FormLabel className="text-xs text-radar-muted font-body">折现率 (%)</FormLabel><FormControl><Input type="number" step="0.5" placeholder="如 10" className="bg-radar-surface border-radar-border text-radar-warmwhite font-body" {...field} /></FormControl><FormMessage /></FormItem>} />
                <FormField control={form.control} name="growthRate" render={({
              field
            }) => <FormItem><FormLabel className="text-xs text-radar-muted font-body">增长率 (%)</FormLabel><FormControl><Input type="number" step="0.5" placeholder="如 10" className="bg-radar-surface border-radar-border text-radar-warmwhite font-body" {...field} /></FormControl><FormMessage /></FormItem>} />
              </div>
              <FormField control={form.control} name="perpetualRate" render={({
            field
          }) => <FormItem><FormLabel className="text-xs text-radar-muted font-body">永续增长率 (%)</FormLabel><FormControl><Input type="number" step="0.5" placeholder="如 3" className="bg-radar-surface border-radar-border text-radar-warmwhite font-body" {...field} /></FormControl><FormMessage /></FormItem>} />
              <Button type="submit" disabled={calculating} className="w-full bg-radar-gold text-radar-bg font-display font-bold hover:brightness-110">
                {calculating ? <RefreshCw className="w-4 h-4 animate-spin mx-auto" /> : '计算内在价值'}
              </Button>
            </form>
          </Form>
          {valuationResult && <div className="mt-6 bg-radar-surface rounded-lg border border-radar-border p-5 animate-fade-in">
              <h3 className="font-display text-lg font-bold text-radar-warmwhite mb-4">估值结果</h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center bg-radar-bg/50 rounded-lg p-3"><p className="text-xs text-radar-bullish mb-2">保守估值</p><p className="text-lg font-display font-bold text-radar-warmwhite">¥{formatNumber(valuationResult.conservative, 2)}</p></div>
                <div className="text-center bg-radar-bg/50 rounded-lg p-3 border border-radar-gold/30"><p className="text-xs text-radar-neutral mb-2">中值估值</p><p className="text-lg font-display font-bold text-radar-gold">¥{formatNumber(valuationResult.median, 2)}</p></div>
                <div className="text-center bg-radar-bg/50 rounded-lg p-3"><p className="text-xs text-radar-bearish mb-2">乐观估值</p><p className="text-lg font-display font-bold text-radar-warmwhite">¥{formatNumber(valuationResult.optimistic, 2)}</p></div>
              </div>
              {financials && <div className="mt-4 pt-4 border-t border-radar-border flex items-center justify-between">
                  <span className="text-xs text-radar-muted font-body">对比当前股价</span>
                  <span className="text-sm font-display font-bold text-radar-warmwhite">¥{formatNumber(financials.current_price, 2)}</span>
                  <span className={cn('text-xs font-body px-2 py-0.5 rounded-full', valuationResult.median > financials.current_price ? 'bg-radar-bullish/20 text-radar-bullish' : 'bg-radar-bearish/20 text-radar-bearish')}>
                    {valuationResult.median > financials.current_price ? '低于内在价值' : '高于内在价值'}
                  </span>
                </div>}
            </div>}
        </div>}
      <TabBar activeTab="calculator" onNavigate={pageId => $w.utils.navigateTo({
      pageId
    })} />
    </div>;
}