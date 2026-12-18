import { ArrowLeft, RefreshCw } from 'lucide-react';
import { ErrorBoundary, type FallbackProps } from 'react-error-boundary';
import { navGroups, TAB_RENDERERS, type WorkstationTab } from './workstation/tabConfig';
import { useUnsavedChanges } from '../../contexts/UnsavedChangesContext';
import { usePermissions } from '../../hooks/usePermissions';

interface Props {
  /** 当前模块，来自 URL（`/workstation/:tab`） */
  tab: WorkstationTab;
  onTabChange: (tab: WorkstationTab) => void;
  /** 离开管理工作台回到会话页 */
  onExit: () => void;
}

function ModuleFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 p-8 text-center" role="alert">
      <h3 className="text-base font-semibold text-[var(--color-text-primary)]">Module Error</h3>
      <p className="text-sm text-[var(--color-text-muted)]">{(error as Error)?.message || 'Unknown error'}</p>
      <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[var(--color-accent)] text-white border-none cursor-pointer text-sm hover:opacity-90" onClick={resetErrorBoundary}><RefreshCw size={14} /> Retry</button>
    </div>
  );
}

/**
 * 管理工作台（独立页面）。
 *
 * 改造前它是一个 `fixed inset-0` + `90vw × 85vh` 的模态，点击遮罩即关闭、模块状态不进 URL；
 * 现在它是 `/workstation/:tab` 路由下的常规页面：模块由 URL 决定，刷新与分享都能回到原处。
 */
export default function WorkstationPage({ tab, onTabChange, onExit }: Props) {
  const { canAccess } = usePermissions();
  const { confirmNavigation } = useUnsavedChanges();
  const visibleGroups = navGroups
    .map((group) => ({ ...group, tabs: group.tabs.filter((item) => canAccess(item.requiredRoles)) }))
    .filter((group) => group.tabs.length > 0);

  const currentTab = navGroups.flatMap((group) => group.tabs).find((item) => item.id === tab);

  const handleTabChange = (next: WorkstationTab) => {
    if (next === tab) return;
    if (!confirmNavigation()) return;
    onTabChange(next);
  };

  const handleExit = () => {
    if (!confirmNavigation()) return;
    onExit();
  };

  return (
    <div className="wsta-root flex h-full min-h-0 w-full flex-col bg-[var(--color-surface-raised)]">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--color-border-subtle)] px-5">
        <h1 className="m-0 text-sm font-semibold tracking-tight text-[var(--color-text-primary)]">
          管理工作台
        </h1>
        <button
          type="button"
          onClick={handleExit}
          className="flex items-center gap-1.5 rounded-md border-none bg-transparent px-2 py-1 text-xs text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]"
        >
          <ArrowLeft size={14} />
          返回会话
        </button>
      </header>
      <div className="flex min-h-0 flex-1 flex-row">
        <nav
          aria-label="工作台模块"
          className="flex w-[200px] flex-shrink-0 flex-col overflow-y-auto bg-[var(--color-surface-raised)] px-3 py-2"
        >
          {visibleGroups.map((group) => (
            <div key={group.label} className="mt-4 first:mt-1">
              <div className="px-2 pb-2 text-xs font-semibold uppercase leading-5 tracking-[0.08em] text-[var(--color-text-muted)]">
                {group.label}
              </div>
              {group.tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabChange(item.id)}
                  aria-current={tab === item.id ? 'page' : undefined}
                  className={`mb-0.5 flex w-full cursor-pointer items-center gap-2.5 rounded-md border-none px-2.5 py-2 text-left text-sm transition-all duration-100
                    ${tab === item.id
                      ? 'bg-[var(--color-accent)]/10 font-medium text-[var(--color-accent)]'
                      : 'bg-transparent font-normal text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]'
                    }`}
                >
                  <item.icon size={16} className={`flex-shrink-0 ${tab === item.id ? 'opacity-100' : 'opacity-60'}`} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[var(--color-surface-raised)]">
          <header className="flex flex-shrink-0 items-center justify-between px-6 pb-4 pt-5">
            <div className="flex min-w-0 items-center gap-3">
              {currentTab && (
                <>
                  <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent)]/10 text-[var(--color-accent)]">
                    <currentTab.icon size={15} />
                  </span>
                  <div className="flex flex-col">
                    <h2 className="m-0 truncate text-sm font-semibold leading-tight tracking-tight text-[var(--color-text-primary)]">
                      {currentTab.label}
                    </h2>
                    <p className="m-0 mt-px text-[11px] leading-tight text-[var(--color-text-tertiary)]">
                      {currentTab.description}
                    </p>
                  </div>
                </>
              )}
            </div>
          </header>
          <div
            className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[var(--color-surface-raised)]"
            style={{ paddingBottom: 30 }}
          >
            <ErrorBoundary key={tab} FallbackComponent={ModuleFallback}>
              {TAB_RENDERERS[tab]({ onNavigate: (next) => handleTabChange(next as WorkstationTab) })}
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
}
