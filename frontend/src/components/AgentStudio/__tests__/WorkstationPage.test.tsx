import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import WorkstationPage from '../WorkstationPage';
import { TestProviders } from '../../../test/setup';

const { mockTeamsTab, mockPromptsTab, mockOutputTab } = vi.hoisted(() => ({
  mockTeamsTab: vi.fn(() => <div data-testid="teams-tab">Teams</div>),
  mockPromptsTab: vi.fn(() => <div data-testid="prompts-tab">Prompts</div>),
  mockOutputTab: vi.fn(() => <div data-testid="output-tab">Output</div>),
}));

vi.mock('../workstation/tabConfig', () => ({
  navGroups: [
    {
      label: '管理',
      tabs: [
        { id: 'teams', label: '团队管理', icon: () => <span>TeamIcon</span>, description: '管理团队和成员' },
        { id: 'prompts', label: '提示词', icon: () => <span>PromptIcon</span>, description: '编辑和管理提示词模板' },
        { id: 'output', label: '输出约束', icon: () => <span>OutputIcon</span>, description: '配置输出约束和格式' },
      ],
    },
  ],
  TAB_RENDERERS: {
    teams: mockTeamsTab,
    prompts: mockPromptsTab,
    output: mockOutputTab,
  },
}));

vi.mock('lucide-react', () => ({
  RefreshCw: () => <span>Refresh</span>,
  ArrowLeft: () => <span data-testid="icon-arrow-left" />,
}));

function renderPage(tab: 'teams' | 'prompts' | 'output' = 'teams', overrides: Partial<{ onTabChange: () => void; onExit: () => void }> = {}) {
  const onTabChange = overrides.onTabChange ?? vi.fn();
  const onExit = overrides.onExit ?? vi.fn();
  render(
    <TestProviders>
      <WorkstationPage tab={tab} onTabChange={onTabChange} onExit={onExit} />
    </TestProviders>,
  );
  return { onTabChange, onExit };
}

describe('WorkstationPage', { tags: ['integration'] }, () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders page header, sidebar groups and tabs', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: '管理工作台' })).toBeInTheDocument();
    expect(screen.getByText('管理')).toBeInTheDocument();
    expect(screen.getAllByText('团队管理').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('提示词')).toBeInTheDocument();
    expect(screen.getByText('输出约束')).toBeInTheDocument();
  });

  it('renders the module that the URL points at', () => {
    renderPage('teams');

    expect(screen.getByTestId('teams-tab')).toBeInTheDocument();
    expect(mockTeamsTab).toHaveBeenCalled();
    expect(screen.getByText('管理团队和成员')).toBeInTheDocument();
  });

  it('requests a tab change instead of switching locally (URL is the source of truth)', () => {
    const { onTabChange } = renderPage('teams');

    fireEvent.click(screen.getByText('提示词'));
    expect(onTabChange).toHaveBeenCalledWith('prompts');
    // 受控组件：未拿到新 tab 之前仍渲染原模块
    expect(screen.getByTestId('teams-tab')).toBeInTheDocument();
  });

  it('renders the module content for a non-default tab', () => {
    renderPage('output');

    expect(screen.getByTestId('output-tab')).toBeInTheDocument();
    expect(mockOutputTab).toHaveBeenCalled();
  });

  it('marks the active tab for assistive tech', () => {
    renderPage('prompts');

    const buttons = screen.getAllByText('提示词').map((el) => el.closest('button'));
    const active = buttons.find((btn) => btn?.getAttribute('aria-current') === 'page');
    expect(active).toBeTruthy();
    expect(active?.className).toContain('text-[var(--color-accent)]');
  });

  it('exits back to chat through onExit', () => {
    const { onExit } = renderPage();

    fireEvent.click(screen.getByText('返回会话'));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it('passes an onNavigate callback down to the module renderer', () => {
    renderPage();

    expect(mockTeamsTab).toHaveBeenCalledWith(
      expect.objectContaining({
        onNavigate: expect.any(Function),
      }),
    );
  });
});
