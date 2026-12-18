import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useUnsavedGuard } from '../hooks/useUnsavedGuard';

interface UnsavedChangesValue {
  /** 当前模块是否存在未保存的修改 */
  dirty: boolean;
  /** 由编辑型模块（如工作流编辑器）上报脏状态 */
  setDirty: (dirty: boolean) => void;
  /** 离开当前页面前调用；返回 false 表示用户取消跳转 */
  confirmNavigation: () => boolean;
}

const DEFAULT_VALUE: UnsavedChangesValue = {
  dirty: false,
  setDirty: () => undefined,
  confirmNavigation: () => true,
};

const UnsavedChangesContext = createContext<UnsavedChangesValue>(DEFAULT_VALUE);

/**
 * 模块级未保存改动上下文。
 *
 * 页面壳（工作台 / 设置 / 系统管理）负责拦截跳转，具体模块负责上报脏状态；
 * 模块可以脱离 Provider 单独渲染（单测、Storybook），此时退化为「无守卫」。
 */
export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const [dirty, setDirtyState] = useState(false);
  const { confirmNavigation } = useUnsavedGuard(dirty);

  const setDirty = useCallback((next: boolean) => {
    setDirtyState((prev) => (prev === next ? prev : next));
  }, []);

  const value = useMemo<UnsavedChangesValue>(
    () => ({ dirty, setDirty, confirmNavigation }),
    [dirty, setDirty, confirmNavigation],
  );

  return (
    <UnsavedChangesContext.Provider value={value}>{children}</UnsavedChangesContext.Provider>
  );
}

export function useUnsavedChanges(): UnsavedChangesValue {
  return useContext(UnsavedChangesContext);
}
