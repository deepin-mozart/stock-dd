// @ts-ignore;
import React from 'react';
// @ts-ignore;
import { Home, BarChart3, Calculator, User } from 'lucide-react';

const tabs = [{
  id: 'home',
  label: '自选股',
  icon: Home,
  pageId: 'home'
}, {
  id: 'stock-detail',
  label: '详情',
  icon: BarChart3,
  pageId: 'stock-detail'
}, {
  id: 'calculator',
  label: '计算器',
  icon: Calculator,
  pageId: 'calculator'
}, {
  id: 'profile',
  label: '我的',
  icon: User,
  pageId: 'profile'
}];
export function TabBar({
  activeTab,
  onNavigate,
  className
}) {
  return <div className={`fixed bottom-0 left-0 right-0 bg-radar-surface/95 backdrop-blur-lg border-t border-radar-border z-50 ${className || ''}`}>
      <div className="flex items-center justify-around px-2 pb-safe">
        {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return <button key={tab.id} onClick={() => onNavigate && onNavigate(tab.pageId)} className={`flex flex-col items-center py-2 px-3 transition-colors duration-200 ${isActive ? 'text-radar-gold' : 'text-radar-muted hover:text-radar-warmwhite'}`}>
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'animate-pulse-gold rounded-full' : ''}`} />
              <span className="text-xs font-body">{tab.label}</span>
            </button>;
      })}
      </div>
    </div>;
}
export default TabBar;