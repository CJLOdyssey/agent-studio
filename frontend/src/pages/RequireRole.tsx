import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { usePermissions, type Role } from '../hooks/usePermissions';
import Logger from '../utils/logger';

interface Props {
  /** 放行所需角色（满足任一即可） */
  roles: readonly Role[];
  children: ReactNode;
}

/**
 * 前端角色守卫。
 *
 * 只用于「不渲染无权页面」，不承担安全职责：后端 `/api/admin/*` 对未授权请求
 * 返回 403 且已有审计，这里额外把命中记录打点上报，便于发现越权尝试。
 */
export default function RequireRole({ roles, children }: Props) {
  const navigate = useNavigate();
  const { roles: userRoles, canAccess } = usePermissions();
  const allowed = canAccess(roles);

  useEffect(() => {
    if (!allowed) {
      Logger.error('RBAC 403: 前端拒绝渲染受限页面', { required: roles, actual: userRoles });
    }
  }, [allowed, roles, userRoles]);

  if (!allowed) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center" role="alert">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--color-danger)_14%,transparent)] text-[var(--color-danger)]">
          <ShieldAlert size={20} />
        </span>
        <h1 className="m-0 text-base font-semibold text-[var(--color-text-primary)]">403 无访问权限</h1>
        <p className="m-0 max-w-sm text-sm leading-relaxed text-[var(--color-text-secondary)]">
          系统管理仅对组织超级管理员开放。如需访问，请联系组织管理员调整角色。
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-1 cursor-pointer rounded-md border border-[var(--color-border)] bg-transparent px-3 py-1.5 text-sm text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-surface-hover)]"
        >
          返回会话
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
