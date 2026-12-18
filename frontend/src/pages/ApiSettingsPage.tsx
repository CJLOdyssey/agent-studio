import { Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import AppShell from '../components/AppShell';
import ApiManagementPanel from '../components/AgentStudio/settings/ApiManagementPanel';
import { UnsavedChangesProvider } from '../contexts/UnsavedChangesContext';
import { usePermissions } from '../hooks/usePermissions';

/**
 * `/settings/api` —— 个人设置 · API 管理。
 *
 * 这里的密钥是「当前用户自己的」BYOK 凭据；组织级模型与配额在 `/admin/models`。
 * 改造前它挂在用户头像菜单里并以 367 行弹窗承载，组织级配置被降级成个人设置。
 */
export default function ApiSettingsPage() {
  const { isSuperAdmin } = usePermissions();

  return (
    <AppShell area="settings">
      <UnsavedChangesProvider>
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--color-border-subtle)] px-6 pb-4 pt-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--color-accent)_14%,transparent)] text-[var(--color-accent)]">
              <KeyRound size={16} />
            </span>
            <div className="min-w-0">
              <h1 className="m-0 text-sm font-semibold tracking-tight text-[var(--color-text-primary)]">API 管理</h1>
              <p className="m-0 mt-0.5 text-xs leading-relaxed text-[var(--color-text-tertiary)]">
                管理你个人的模型服务密钥（BYOK）、可用模型与调用量；密钥仅对你本人生效。
              </p>
            </div>
          </div>
          {isSuperAdmin && (
            <Link
              to="/admin/models"
              className="shrink-0 self-center text-xs text-[var(--color-accent)] no-underline hover:underline"
            >
              组织级策略在「系统管理」→
            </Link>
          )}
        </header>
        <div className="app-shell-page min-h-0 flex-1">
          <ApiManagementPanel />
        </div>
      </UnsavedChangesProvider>
    </AppShell>
  );
}
