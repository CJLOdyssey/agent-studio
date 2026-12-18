import { useCallback, useEffect } from 'react';

/**
 * 未保存改动守卫。
 *
 * - `beforeunload`：刷新 / 关闭标签页时交给浏览器弹原生确认。
 * - `confirmNavigation`：站内跳转（切换模块、返回会话、离开页面）前由调用方触发确认。
 *
 * 之所以不使用 react-router 的 `useBlocker`：项目使用 `BrowserRouter`（非数据路由），
 * `useBlocker` 在数据路由之外不可用。
 */
export function useUnsavedGuard(
  dirty: boolean,
  message = '当前页面有未保存的修改，离开后将丢失。确定要离开吗？',
) {
  useEffect(() => {
    if (!dirty) return undefined;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // 兼容旧浏览器：部分实现要求 returnValue 为非空字符串
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirty]);

  const confirmNavigation = useCallback(() => {
    if (!dirty) return true;
    return window.confirm(message);
  }, [dirty, message]);

  return { dirty, confirmNavigation };
}

export default useUnsavedGuard;
