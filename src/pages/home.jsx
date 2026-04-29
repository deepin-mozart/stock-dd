// @ts-ignore;
import React, { useState, useEffect } from 'react';
// @ts-ignore;
import { useToast } from '@/components/ui';
// @ts-ignore;
import { TrendingUp, BarChart3, Eye } from 'lucide-react';
// @ts-ignore;
import { cn, getTriValuation } from '@/lib/utils';

import { TabBar } from '@/components/TabBar';
import { StockCard } from '@/components/StockCard';
import { SearchBar } from '@/components/SearchBar';
import { DisclaimerBanner } from '@/components/DisclaimerBanner';
export default function Home(props) {
  const {
    $w
  } = props;
  const {
    toast
  } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [stocks, setStocks] = useState([]);
  const [financials, setFinancials] = useState({});
  const [valuations, setValuations] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  useEffect(() => {
    loadStocks();
  }, []);
  const loadStocks = async () => {
    setLoading(true);
    try {
      const result = await $w.cloud.callDataSource({
        dataSourceName: 'stock_base',
        methodName: 'wedaGetRecordsV2',
        params: {
          filter: {
            where: {}
          },
          orderBy: [{
            createdAt: 'desc'
          }],
          select: {
            $master: true
          },
          getCount: true,
          pageSize: 50,
          pageNumber: 1
        }
      });
      const stockRecords = result?.records || [];
      setStocks(stockRecords);
      const finResult = await $w.cloud.callDataSource({
        dataSourceName: 'financial_report',
        methodName: 'wedaGetRecordsV2',
        params: {
          filter: {
            where: {}
          },
          orderBy: [{
            createdAt: 'desc'
          }],
          select: {
            $master: true
          },
          getCount: true,
          pageSize: 50,
          pageNumber: 1
        }
      });
      const finRecords = finResult?.records || [];
      const finMap = {};
      finRecords.forEach(r => {
        if (!finMap[r.stock_code]) finMap[r.stock_code] = r;
      });
      setFinancials(finMap);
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
      const discountRate = config.discount_rate || 0.10;
      const perpetualRate = config.perpetual_growth_rate || 0.03;
      const growthMid = config.growth_rate_mid || 0.10;
      const valMap = {};
      stockRecords.forEach(stock => {
        const fin = finMap[stock.code];
        if (fin && fin.fcf) {
          valMap[stock.code] = getTriValuation(fin.fcf, discountRate, growthMid, perpetualRate);
        }
      });
      setValuations(valMap);
    } catch (e) {
      toast({
        title: '加载失败',
        description: e.message || '无法加载股票数据',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  const handleSearch = async query => {
    setSearchQuery(query);
    try {
      const result = await $w.cloud.callDataSource({
        dataSourceName: 'stock_base',
        methodName: 'wedaGetRecordsV2',
        params: {
          filter: {
            where: {
              $or: [{
                code: {
                  $search: query
                }
              }, {
                name: {
                  $search: query
                }
              }]
            }
          },
          orderBy: [{
            createdAt: 'desc'
          }],
          select: {
            $master: true
          },
          getCount: true,
          pageSize: 20,
          pageNumber: 1
        }
      });
      setStocks(result?.records || []);
    } catch (e) {
      toast({
        title: '搜索失败',
        description: e.message || '搜索出错',
        variant: 'destructive'
      });
    }
  };
  const handleStockClick = stock => {
    $w.utils.navigateTo({
      pageId: 'stock-detail',
      params: {
        code: stock.code
      }
    });
  };
  const handleStar = async stock => {
    const userId = $w.auth.currentUser?.userId;
    if (!userId) {
      toast({
        title: '请先登录',
        description: '收藏功能需要登录后使用'
      });
      const tcb = await $w.cloud.getCloudInstance();
      tcb.auth().toDefaultLoginPage({
        config_version: 'env',
        redirect_uri: window.location.href
      });
      return;
    }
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
            subscribed_stocks: [...(stock.subscribed_stocks || []), stock.code]
          },
          create: {
            user_id: userId,
            openid: userId,
            member_status: 'trial',
            trial_end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            subscribed_stocks: [stock.code]
          }
        }
      });
      toast({
        title: '已收藏',
        description: `${stock.name} 已添加到自选股`
      });
    } catch (e) {
      toast({
        title: '收藏失败',
        description: e.message || '无法收藏股票',
        variant: 'destructive'
      });
    }
  };
  const filteredStocks = stocks.filter(stock => {
    if (activeTab === 'all') return true;
    const val = valuations[stock.code];
    const fin = financials[stock.code];
    if (!val || !fin) return false;
    const safetyMargin = (val.median - fin.current_price) / val.median;
    if (activeTab === 'undervalued') return safetyMargin > 0.2;
    if (activeTab === 'overvalued') return safetyMargin < -0.2;
    return true;
  });
  const tabs = [{
    id: 'all',
    label: '全部'
  }, {
    id: 'undervalued',
    label: '低估',
    icon: TrendingUp
  }, {
    id: 'overvalued',
    label: '高估',
    icon: BarChart3
  }];
  return <div className="min-h-screen bg-radar-bg pb-20">
      <div className="sticky top-0 z-40 bg-radar-bg/95 backdrop-blur-lg border-b border-radar-border">
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-radar-warmwhite">价值雷达</h1>
              <p className="text-sm text-radar-muted font-body mt-1">发现内在价值，洞察投资先机</p>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-radar-gold" />
              <span className="text-xs text-radar-gold font-body">{filteredStocks.length} 只股票</span>
            </div>
          </div>
          <SearchBar onSearch={handleSearch} placeholder="搜索股票代码或名称..." />
        </div>
        <div className="flex items-center gap-2 px-5 pb-3">
          {tabs.map(tab => <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={cn('px-4 py-1.5 rounded-full text-xs font-body transition-all duration-300', activeTab === tab.id ? 'bg-radar-gold text-radar-bg font-semibold' : 'bg-radar-surface text-radar-muted hover:text-radar-warmwhite border border-radar-border')}>
              {tab.label}
            </button>)}
        </div>
      </div>
      <div className="px-5 pt-4"><DisclaimerBanner /></div>
      <div className="px-5 pt-2">
        {loading ? <div className="grid grid-cols-1 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="bg-radar-surface rounded-lg border border-radar-border p-4">
                <div className="skeleton h-5 w-24 rounded mb-3" />
                <div className="skeleton h-4 w-16 rounded mb-4" />
                <div className="grid grid-cols-2 gap-3"><div className="skeleton h-8 w-20 rounded" /><div className="skeleton h-8 w-20 rounded" /></div>
              </div>)}
          </div> : filteredStocks.length === 0 ? <div className="text-center py-12">
            <BarChart3 className="w-12 h-12 text-radar-muted mx-auto mb-3" />
            <p className="text-sm text-radar-muted font-body">{searchQuery ? `未找到"${searchQuery}"相关股票` : '暂无自选股数据'}</p>
          </div> : <div className="grid grid-cols-1 gap-4">
            {filteredStocks.map(stock => <StockCard key={stock._id || stock.code} stock={stock} financials={financials[stock.code]} valuation={valuations[stock.code]} onClick={handleStockClick} onStar={handleStar} />)}
          </div>}
      </div>
      <TabBar activeTab="home" onNavigate={pageId => $w.utils.navigateTo({
      pageId
    })} />
    </div>;
}