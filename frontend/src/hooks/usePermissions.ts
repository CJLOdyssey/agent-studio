import { useCallback, useMemo } from 'react';
import { useAuth } from '../components/auth';

/** 与后端 `backend/src/organization/role_manager.py` 保持一致的四个角色 */
export const ROLE = {
  superAdmin: 'super_admin',
  workflowAdmin: 'workflow_admin',
  workflowOperator: 'workflow_operator',
  user: 'user',
} as const;

export type Role = (typeof ROLE)[keyof typeof ROLE];

/**
 * 前端 RBAC：只用于「藏起不该看到的入口」，真正的权限校验仍在后端
 * （`/api/admin/*` 未授权会返回 403，且已有审计）。
 */
export function usePermissions() {
  const { user, isAuthenticated } = useAuth();
  const roles = useMemo(() => user?.roles ?? [], [user]);

  const hasRole = useCallback(
    (required: Role | readonly Role[]) => {
      if (!required) return true;
      const list = Array.isArray(required) ? required : [required];
      return list.some((role) => roles.includes(role));
    },
    [roles],
  );

  const isSuperAdmin = roles.includes(ROLE.superAdmin);

  const canAccess = useCallback(
    (required?: readonly Role[]) => (required && required.length > 0 ? hasRole(required) : true),
    [hasRole],
  );

  return { roles, hasRole, canAccess, isSuperAdmin, isAuthenticated };
}

export default usePermissions;
