// @ts-ignore;
import React, { useState } from 'react';
// @ts-ignore;
import { cn } from '@/lib/utils';
// @ts-ignore;
import { AlertTriangle, X } from 'lucide-react';

export function DisclaimerBanner({
  className
}) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return <div className={cn('relative bg-radar-surface/80 backdrop-blur-sm border border-radar-gold/30 rounded-lg p-4 mb-4', className)}>
      <button onClick={() => setVisible(false)} className="absolute top-2 right-2 text-radar-muted hover:text-radar-warmwhite transition-colors">
        <X className="w-4 h-4" />
      </button>
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-radar-gold flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-body text-radar-warmwhite font-semibold mb-1">免责声明</p>
          <p className="text-xs font-body text-radar-muted leading-relaxed">
            本工具仅供财务数据结构化展示，不构成任何投资建议。股市有风险，入市需谨慎。
            所有估值结果基于公开财务数据与预设模型参数，实际投资需考虑更多因素。
          </p>
        </div>
      </div>
    </div>;
}
export default DisclaimerBanner;