import React, { Suspense } from 'react';
import { Bot, MessageSquare, FileCheck, Wrench, Server, Zap, Users, BarChart3, FileText, GitBranch, Cpu } from 'lucide-react';
import { TableSkeleton } from './shared/LoadingSkeleton';
import type { Role } from '../../../hooks/usePermissions';

const AgentManagement = React.lazy(() => import('./agent/AgentManagement'));
const PromptManagement = React.lazy(() => import('./prompt/PromptManagement'));
const OutputConstraintManagement = React.lazy(() => import('./output/OutputConstraintManagement'));
const ToolManagement = React.lazy(() => import('./tool/ToolManagement'));
const MCPManagement = React.lazy(() => import('./mcp/MCPManagement'));
const SkillManagement = React.lazy(() => import('./skill/SkillManagement'));
const TeamManagement = React.lazy(() => import('./team/TeamManagement'));
const WorkflowManagement = React.lazy(() => import('./workflow/WorkflowManagement'));
const MonitorCenter = React.lazy(() => import('./monitor/MonitorCenter'));
const LogAudit = React.lazy(() => import('./logs/LogAudit'));

export type WorkstationTab = 'agents' | 'prompts' | 'outputs' | 'tools' | 'mcp' | 'skills' | 'teams' | 'workflow' | 'monitor' | 'logs';

export const WORKSTATION_TABS: readonly WorkstationTab[] = [
  'agents',
  'prompts',
  'outputs',
  'tools',
  'mcp',
  'skills',
  'teams',
  'workflow',
  'monitor',
  'logs',
] as const;

export const DEFAULT_WORKSTATION_TAB: WorkstationTab = 'teams';

export function isWorkstationTab(value: string | undefined): value is WorkstationTab {
  return !!value && (WORKSTATION_TABS as readonly string[]).includes(value);
}

interface NavTab {
  id: WorkstationTab;
  label: string;
  icon: typeof Bot;
  /** 模块标题下方的单行说明 */
  description: string;
  /**
   * 可见所需角色；为空表示「登录即可见」。
   * 目前 10 个模块均不再区分角色，仅保留机制供后续按组织策略收紧。
   */
  requiredRoles?: readonly Role[];
}

export interface NavGroup {
  label: string;
  tabs: NavTab[];
}

export const navGroups: NavGroup[] = [
  {
    label: '核心资源',
    tabs: [
      { id: 'teams', label: '团队管理', icon: Users, description: '管理团队和成员' },
      { id: 'workflow', label: '工作流', icon: GitBranch, description: '配置自动化工作流' },
      { id: 'agents', label: 'Agent 管理', icon: Cpu, description: '管理 Agent 配置和部署' },
      { id: 'prompts', label: '提示词管理', icon: MessageSquare, description: '编辑和管理提示词模板' },
      { id: 'outputs', label: '输出约束', icon: FileCheck, description: '配置输出约束和格式' },
    ],
  },
  {
    label: '集成',
    tabs: [
      { id: 'tools', label: '工具管理', icon: Wrench, description: '管理可用工具集成' },
      { id: 'mcp', label: 'MCP 管理', icon: Server, description: '管理 MCP 协议连接' },
      { id: 'skills', label: 'Skills 管理', icon: Zap, description: '管理 Skills 能力集' },
    ],
  },
  {
    label: '运维',
    tabs: [
      { id: 'monitor', label: '监控中心', icon: BarChart3, description: '系统运行监控和告警' },
      { id: 'logs', label: '审计日志', icon: FileText, description: '查看操作审计日志' },
    ],
  },
];

type RendererProps = { onNavigate?: (tab: string) => void };

export const TAB_RENDERERS: Record<WorkstationTab, (props: RendererProps) => React.ReactNode> = {
  agents: () => <Suspense fallback={<TableSkeleton />}><AgentManagement /></Suspense>,
  prompts: () => <Suspense fallback={<TableSkeleton />}><PromptManagement /></Suspense>,
  outputs: () => <Suspense fallback={<TableSkeleton />}><OutputConstraintManagement /></Suspense>,
  tools: () => <Suspense fallback={<TableSkeleton />}><ToolManagement /></Suspense>,
  mcp: () => <Suspense fallback={<TableSkeleton />}><MCPManagement /></Suspense>,
  skills: () => <Suspense fallback={<TableSkeleton />}><SkillManagement /></Suspense>,
  teams: () => <Suspense fallback={<TableSkeleton />}><TeamManagement /></Suspense>,
  workflow: () => <Suspense fallback={<TableSkeleton />}><WorkflowManagement /></Suspense>,
  monitor: ({ onNavigate }) => <Suspense fallback={<TableSkeleton />}><MonitorCenter onNavigate={(tab: string) => onNavigate?.(tab)} /></Suspense>,
  logs: () => <Suspense fallback={<TableSkeleton />}><LogAudit /></Suspense>,
};
