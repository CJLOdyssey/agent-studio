import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell';
import WorkstationPage from '../components/AgentStudio/WorkstationPage';
import {
  DEFAULT_WORKSTATION_TAB,
  isWorkstationTab,
  type WorkstationTab,
} from '../components/AgentStudio/workstation/tabConfig';
import { UnsavedChangesProvider } from '../contexts/UnsavedChangesContext';

/**
 * `/workstation/:tab` 路由壳。
 *
 * - 模块由 URL 决定，刷新 / 分享 / 浏览器前进后退都落在同一模块；
 * - 非法 tab 静默重定向到默认模块（不渲染 404，避免用户在地址栏打错就卡死）。
 */
export default function WorkstationRoute() {
  const { tab } = useParams<{ tab: string }>();
  const navigate = useNavigate();

  const resolvedTab: WorkstationTab = isWorkstationTab(tab) ? tab : DEFAULT_WORKSTATION_TAB;

  useEffect(() => {
    if (!isWorkstationTab(tab)) {
      navigate(`/workstation/${DEFAULT_WORKSTATION_TAB}`, { replace: true });
    }
  }, [tab, navigate]);

  return (
    <AppShell area="workstation">
      <UnsavedChangesProvider>
        <WorkstationPage
          tab={resolvedTab}
          onTabChange={(next) => navigate(`/workstation/${next}`)}
          onExit={() => navigate('/')}
        />
      </UnsavedChangesProvider>
    </AppShell>
  );
}
