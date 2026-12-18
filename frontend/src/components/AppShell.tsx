import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, KeyRound, MessageSquare, ShieldCheck } from 'lucide-react';
import { usePermissions } from '../hooks/usePermissions';

export type AppArea = 'chat' | 'workstation' | 'settings' | 'admin';

interface RailItem {
  key: AppArea;
  label: string;
  icon: typeof Bot;
  to: string;
  /** 未登录时禁止进入（工作台依赖会话身份） */
  requiresAuth?: boolean;
}

const NAV_ITEMS: RailItem[] = [
  { key: 'chat', label: '对话', icon: MessageSquare, to: '/' },
  { key: 'workstation', label: '管理工作台', icon: Bot, to: '/workstation/agents', requiresAuth: true },
  { key: 'settings', label: 'API 管理', icon: KeyRound, to: '/settings/api', requiresAuth: true },
];

const ADMIN_ITEM: RailItem = {
  key: 'admin',
  label: '系统管理',
  icon: ShieldCheck,
  to: '/admin/models',
  requiresAuth: true,
};

interface Props {
  /** 当前所属功能区，用于高亮左侧导航 */
  area: AppArea;
  children: ReactNode;
}

/**
 * 全屏功能页外壳：左侧 56px 全局导航 + 右侧内容区。
 * 管理工作台、API 管理、系统管理都是「页」，不再寄生在会话页的弹窗里。
 */
export default function AppShell({ area, children }: Props) {
  const navigate = useNavigate();
  const { isAuthenticated, isSuperAdmin } = usePermissions();

  const items = isSuperAdmin ? [...NAV_ITEMS, ADMIN_ITEM] : NAV_ITEMS;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <nav
        aria-label="全局导航"
        className="flex w-14 shrink-0 flex-col items-center gap-1 border-r border-[var(--color-border-subtle)] bg-[var(--color-surface-sidebar)] py-3"
      >
        <div
          className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent)] text-sm font-semibold text-white"
          aria-hidden="true"
        >
          A
        </div>
        {items.map((item) => {
          const Icon = item.icon;
          const active = area === item.key;
          const disabled = item.requiresAuth && !isAuthenticated;
          return (
            <button
              key={item.key}
              type="button"
              title={item.label}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              disabled={disabled}
              onClick={() => navigate(item.to)}
              className={[
                'flex h-10 w-10 items-center justify-center rounded-lg border-none bg-transparent transition-colors',
                active
                  ? 'bg-[color-mix(in_srgb,var(--color-accent)_18%,transparent)] text-[var(--color-accent)]'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]',
                disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer',
              ].join(' ')}
            >
              <Icon size={18} />
            </button>
          );
        })}
      </nav>
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">{children}</main>
    </div>
  );
}
