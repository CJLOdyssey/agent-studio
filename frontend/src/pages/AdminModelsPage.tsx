import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import AppShell from '../components/AppShell';
import RequireRole from './RequireRole';
import { ROLE } from '../hooks/usePermissions';

const ADMIN_ROLES = [ROLE.superAdmin] as const;

const PLANNED = [
  {
    title: '模型白名单',
    desc: '按组织维度限定可用模型，收掉未被批准的供应商与型号。',
  },
  {
    title: '成员配额',
    desc: '为成员或角色设置日 / 月 token 上限，超额降级到指定模型。',
  },
  {
    title: '成本与告警',
    desc: '按成员与模型聚合消耗，超阈值时向管理员发通知。',
  },
];

/**
 * `/admin/models` —— 系统管理 · 模型与配额。
 *
 * 本期先落地「页面 + 权限守卫 + 信息架构」：组织级策略接口（`/api/admin/models`）
 * 尚未提供，因此这里明确标注未开通，不填充任何假数据。
 */
export default function AdminModelsPage() {
  return (
    <AppShell area="admin">
      <RequireRole roles={ADMIN_ROLES}>
        <header className="flex shrink-0 items-start gap-3 border-b border-[var(--color-border-subtle)] px-6 pb-4 pt-5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--color-accent)_14%,transparent)] text-[var(--color-accent)]">
            <ShieldCheck size={16} />
          </span>
          <div className="min-w-0">
            <h1 className="m-0 text-sm font-semibold tracking-tight text-[var(--color-text-primary)]">模型与配额</h1>
            <p className="m-0 mt-0.5 text-xs leading-relaxed text-[var(--color-text-tertiary)]">
              组织级策略：哪些模型可用、每个成员能用多少、超限如何处置。与个人「API 管理」里的自助密钥互不影响。
            </p>
          </div>
        </header>

        <div className="app-shell-page min-h-0 flex-1 overflow-y-auto px-6 py-5">
          <div
            className="mb-5 rounded-lg border border-[color-mix(in_srgb,var(--color-warning)_35%,transparent)] bg-[color-mix(in_srgb,var(--color-warning)_10%,transparent)] px-4 py-3 text-xs leading-relaxed text-[var(--color-text-secondary)]"
            role="status"
          >
            <strong className="font-semibold text-[var(--color-text-primary)]">接口尚未开通</strong>
            ：后端目前只提供 <code>/api/admin/stats</code>、<code>/api/admin/logs</code> 等审计接口，组织级模型与配额接口尚未实现。本页先落位信息架构与权限守卫，待接口就绪后接入，不展示占位数据。
          </div>

          <h2 className="m-0 mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
            规划中的能力
          </h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {PLANNED.map((item) => (
              <li
                key={item.title}
                className="flex items-start justify-between gap-4 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{item.title}</div>
                  <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">{item.desc}</p>
                </div>
                <span className="shrink-0 rounded-full border border-[var(--color-border-subtle)] px-2 py-0.5 text-[11px] text-[var(--color-text-tertiary)]">
                  规划中
                </span>
              </li>
            ))}
          </ul>

          <p className="m-0 mt-5 text-xs leading-relaxed text-[var(--color-text-tertiary)]">
            现阶段可用的组织级视图：
            <Link to="/workstation/monitor" className="ml-1 text-[var(--color-accent)] no-underline hover:underline">监控中心</Link>
            <span className="mx-1">·</span>
            <Link to="/workstation/logs" className="text-[var(--color-accent)] no-underline hover:underline">审计日志</Link>
          </p>
        </div>
      </RequireRole>
    </AppShell>
  );
}
