import { describe, it, expect, vi } from 'vitest';
import type { ReactNode } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';

vi.mock('../../components/AppShell', () => ({
  default: ({ children }: { children: ReactNode }) => <div data-testid="app-shell">{children}</div>,
}));

vi.mock('../../components/AgentStudio/WorkstationPage', () => ({
  default: ({
    tab,
    onTabChange,
    onExit,
  }: {
    tab: string;
    onTabChange: (next: string) => void;
    onExit: () => void;
  }) => (
    <div data-testid="workstation-page" data-tab={tab}>
      <button type="button" onClick={() => onTabChange('agents')}>go-agents</button>
      <button type="button" onClick={onExit}>exit</button>
    </div>
  ),
}));

import WorkstationRoute from '../WorkstationRoute';

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="path">{location.pathname}</span>;
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<div data-testid="chat-home" />} />
        <Route path="/workstation" element={<WorkstationRoute />} />
        <Route path="/workstation/:tab" element={<WorkstationRoute />} />
      </Routes>
      <LocationProbe />
    </MemoryRouter>,
  );
}

describe('WorkstationRoute', { tags: ['integration'] }, () => {
  it('renders the module named in the URL', () => {
    renderAt('/workstation/agents');

    expect(screen.getByTestId('workstation-page')).toHaveAttribute('data-tab', 'agents');
    expect(screen.getByTestId('path')).toHaveTextContent('/workstation/agents');
  });

  it('redirects an unknown tab to the default module instead of rendering a dead page', async () => {
    renderAt('/workstation/not-a-tab');

    await waitFor(() => {
      expect(screen.getByTestId('path')).toHaveTextContent('/workstation/teams');
    });
    expect(screen.getByTestId('workstation-page')).toHaveAttribute('data-tab', 'teams');
  });

  it('writes tab changes back to the URL', async () => {
    renderAt('/workstation/teams');

    fireEvent.click(screen.getByText('go-agents'));
    await waitFor(() => {
      expect(screen.getByTestId('path')).toHaveTextContent('/workstation/agents');
    });
    expect(screen.getByTestId('workstation-page')).toHaveAttribute('data-tab', 'agents');
  });

  it('returns to the chat page on exit', async () => {
    renderAt('/workstation/agents');

    fireEvent.click(screen.getByText('exit'));
    await waitFor(() => {
      expect(screen.getByTestId('chat-home')).toBeInTheDocument();
    });
  });
});
