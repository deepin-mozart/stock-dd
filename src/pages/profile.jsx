// @ts-ignore;
import React, { useState, useEffect } from 'react';
// @ts-ignore;
import { useToast } from '@/components/ui';
// @ts-ignore;
import { LogIn, LogOut, Crown, Clock, ChevronRight, Shield } from 'lucide-react';
// @ts-ignore;
import { cn } from '@/lib/utils';

import { TabBar } from '@/components/TabBar';
import { DisclaimerBanner } from '@/components/DisclaimerBanner';
export default function Profile(props) {
  const {
    $w
  } = props;
  const {
    toast
  } = useToast();
  const [userSubscription, setUserSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const isLoggedIn = Boolean($w.auth.currentUser?.userId);
  const user = $w.auth.currentUser;
  useEffect(() => {
    if (isLoggedIn) {
      loadSubscription();
    } else {
      setLoading(false);
    }
  }, [isLoggedIn]);
  const loadSubscription = async () => {
    try {
      const result = await $w.cloud.callDataSource({
        dataSourceName: 'user_subscription',
        methodName: 'wedaGetItemV2',
        params: {
          filter: {
            where: {
              $and: [{
                user_id: {
                  $eq: user.userId
                }
              }]
            }
          },
          select: {
            $master: true
          }
        }
      });
      setUserSubscription(result);
    } catch (e) {
      console.log('No subscription record yet');
    } finally {
      setLoading(false);
    }
  };
  const handleLogin = async () => {
    try {
      const tcb = await $w.cloud.getCloudInstance();
      tcb.auth().toDefaultLoginPage({
        config_version: 'env',
        redirect_uri: window.location.href
      });
    } catch (e) {
      toast({
        title: '登录失败',
        description: e.message || '无法跳转登录页',
        variant: 'destructive'
      });
    }
  };
  const handleLogout = async () => {
    try {
      const tcb = await $w.cloud.getCloudInstance();
      await tcb.auth().signOut();
      await tcb.auth().signInAnonymously();
      await $w.auth.getUserInfo({
        force: true
      });
      setUserSubscription(null);
      toast({
        title: '已退出登录',
        description: '已切换为匿名访问'
      });
    } catch (e) {
      toast({
        title: '退出失败',
        description: e.message || '退出登录出错',
        variant: 'destructive'
      });
    }
  };
  const memberStatus = userSubscription?.member_status || 'trial';
  const trialEndDate = userSubscription?.trial_end_date;
  const planType = userSubscription?.plan_type || 'monthly';
  const subscribedStocks = userSubscription?.subscribed_stocks || [];
  const isTrialExpired = memberStatus === 'trial' && trialEndDate && new Date(trialEndDate) < new Date();
  const isMemberActive = memberStatus === 'active';
  const needPayment = !isMemberActive && (memberStatus === 'expired' || isTrialExpired);
  const statusConfig = {
    trial: {
      label: '试用会员',
      color: 'text-radar-neutral',
      bg: 'bg-radar-neutral/20',
      border: 'border-radar-neutral',
      icon: Clock
    },
    active: {
      label: '正式会员',
      color: 'text-radar-bullish',
      bg: 'bg-radar-bullish/20',
      border: 'border-radar-bullish',
      icon: Crown
    },
    expired: {
      label: '已过期',
      color: 'text-radar-bearish',
      bg: 'bg-radar-bearish/20',
      border: 'border-radar-bearish',
      icon: Shield
    }
  };
  const currentStatus = isTrialExpired ? 'expired' : memberStatus;
  const statusInfo = statusConfig[currentStatus] || statusConfig.trial;
  const StatusIcon = statusInfo.icon;
  return <div className="min-h-screen bg-radar-bg pb-20">
      <div className="sticky top-0 z-40 bg-radar-bg/95 backdrop-blur-lg border-b border-radar-border">
        <div className="px-5 py-4"><h1 className="font-display text-lg font-bold text-radar-warmwhite">个人中心</h1></div>
      </div>
      <div className="px-5 py-6">
        <DisclaimerBanner />

        {/* User Info Card */}
        <div className="bg-radar-surface rounded-lg border border-radar-border p-5 mb-6">
          {isLoggedIn ? <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-radar-gold/20 flex items-center justify-center text-radar-gold font-display font-bold text-xl">
                {user?.name?.charAt(0) || user?.nickName?.charAt(0) || 'U'}
              </div>
              <div className="flex-1">
                <h2 className="font-display text-lg font-bold text-radar-warmwhite">{user?.name || user?.nickName || '用户'}</h2>
                <div className={cn('inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-body mt-1', statusInfo.bg, statusInfo.border, statusInfo.color)}>
                  <StatusIcon className="w-3 h-3" />{statusInfo.label}
                </div>
              </div>
              <button onClick={handleLogout} className="p-2 text-radar-muted hover:text-radar-bearish transition-colors" title="退出登录">
                <LogOut className="w-5 h-5" />
              </button>
            </div> : <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-radar-surface border-2 border-radar-border mx-auto mb-3 flex items-center justify-center">
                <LogIn className="w-6 h-6 text-radar-muted" />
              </div>
              <p className="text-sm text-radar-muted font-body mb-3">登录后解锁更多功能</p>
              <button onClick={handleLogin} className="bg-radar-gold text-radar-bg font-display font-bold text-sm px-6 py-2 rounded-lg hover:brightness-110 transition-all">
                微信一键登录
              </button>
            </div>}
        </div>

        {/* Subscription Info */}
        {isLoggedIn && <div className="bg-radar-surface rounded-lg border border-radar-border p-5 mb-6">
            <h3 className="font-display text-base font-bold text-radar-warmwhite mb-4">订阅信息</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-radar-border/50">
                <span className="text-xs text-radar-muted font-body">套餐类型</span>
                <span className="text-sm text-radar-warmwhite font-body">{planType === 'yearly' ? '年度订阅' : '月度订阅'}</span>
              </div>
              {trialEndDate && <div className="flex items-center justify-between py-2 border-b border-radar-border/50">
                  <span className="text-xs text-radar-muted font-body">试用期截止</span>
                  <span className={cn('text-sm font-body', isTrialExpired ? 'text-radar-bearish' : 'text-radar-warmwhite')}>{new Date(trialEndDate).toLocaleDateString('zh-CN')}</span>
                </div>}
              <div className="flex items-center justify-between py-2 border-b border-radar-border/50">
                <span className="text-xs text-radar-muted font-body">关注股票数</span>
                <span className="text-sm text-radar-warmwhite font-body">{subscribedStocks.length} 只</span>
              </div>
            </div>
          </div>}

        {/* Payment Block */}
        {needPayment && <div className="bg-radar-surface rounded-lg border border-radar-gold/30 p-5 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <Crown className="w-6 h-6 text-radar-gold" />
              <div>
                <h3 className="font-display text-base font-bold text-radar-warmwhite">升级为正式会员</h3>
                <p className="text-xs text-radar-muted font-body">解锁全部估值与预警功能</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-radar-bg/50 rounded-lg p-3 text-center border border-radar-border">
                <p className="text-xs text-radar-muted font-body mb-1">月度订阅</p>
                <p className="text-lg font-display font-bold text-radar-gold">¥29<span className="text-xs text-radar-muted">/月</span></p>
              </div>
              <div className="bg-radar-bg/50 rounded-lg p-3 text-center border border-radar-gold/30">
                <p className="text-xs text-radar-muted font-body mb-1">年度订阅</p>
                <p className="text-lg font-display font-bold text-radar-gold">¥199<span className="text-xs text-radar-muted">/年</span></p>
                <p className="text-xs text-radar-bullish font-body">省43%</p>
              </div>
            </div>
            <button className="w-full bg-radar-gold text-radar-bg font-display font-bold text-sm py-2.5 rounded-lg hover:brightness-110 transition-all">
              立即订阅
            </button>
          </div>}

        {/* Menu Items */}
        <div className="bg-radar-surface rounded-lg border border-radar-border overflow-hidden mb-6">
          {[{
          label: '估值参数设置',
          pageId: 'calculator'
        }, {
          label: '自选股管理',
          pageId: 'home'
        }].map((item, idx) => <button key={idx} onClick={() => $w.utils.navigateTo({
          pageId: item.pageId
        })} className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-radar-bg/50 transition-colors border-b border-radar-border/50 last:border-b-0">
              <span className="text-sm text-radar-warmwhite font-body">{item.label}</span>
              <ChevronRight className="w-4 h-4 text-radar-muted" />
            </button>)}
        </div>

        {/* Disclaimer */}
        <div className="bg-radar-surface/50 rounded-lg p-4 border border-radar-border/50">
          <p className="text-xs text-radar-muted font-body leading-relaxed">
            【免责声明】本工具仅供财务数据结构化展示，不构成任何投资建议。股市有风险，入市需谨慎。所有估值结果基于公开财务数据与预设模型参数，实际投资需考虑更多因素。
          </p>
        </div>
      </div>
      <TabBar activeTab="profile" onNavigate={pageId => $w.utils.navigateTo({
      pageId
    })} />
    </div>;
}