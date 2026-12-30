"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";

interface NavigationHistoryValue {
  canGoBack: boolean;
  goBack: () => void;
}

const NavigationHistoryContext = createContext<NavigationHistoryValue>({
  canGoBack: false,
  goBack: () => {},
});

export function NavigationHistoryProvider({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [stack, setStack] = useState<string[]>([pathname]);
  const isPoppingRef = useRef(false);

  useEffect(() => {
    if (isPoppingRef.current) {
      isPoppingRef.current = false;
      return;
    }

    setStack((prev) => {
      if (prev[prev.length - 1] === pathname) return prev;
      const next = [...prev, pathname];
      // Belleği hafif tutmak için son 25 adımı sakla
      return next.length > 25 ? next.slice(next.length - 25) : next;
    });
  }, [pathname]);

  const canGoBack = stack.length > 1 || pathname !== "/";

  const goBack = useCallback(() => {
    if (stack.length > 1) {
      const target = stack[stack.length - 2] || "/";
      isPoppingRef.current = true;
      setStack((prev) => prev.slice(0, -1));
      router.push(target);
      return;
    }

    if (pathname !== "/") {
      isPoppingRef.current = true;
      setStack(["/"]);
      router.push("/");
    }
  }, [stack, pathname, router]);

  return (
    <NavigationHistoryContext.Provider value={{ canGoBack, goBack }}>
      {children}
    </NavigationHistoryContext.Provider>
  );
}

export function useNavigationHistory() {
  return useContext(NavigationHistoryContext);
}
