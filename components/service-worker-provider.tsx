"use client";

import { useEffect, useState } from "react";

type ServiceWorkerContext = {
  ready: boolean;
  controller: ServiceWorker | null;
};

export function ServiceWorkerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ServiceWorkerContext>({
    ready: false,
    controller: null
  });

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    let isMounted = true;

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/"
        });
        if (!registration.active && registration.waiting && navigator.serviceWorker.controller) {
          registration.waiting.postMessage({ type: "SKIP_WAITING" });
        }
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (!isMounted) return;
          setState({ ready: true, controller: navigator.serviceWorker.controller });
        });
        if (navigator.serviceWorker.controller) {
          setState({ ready: true, controller: navigator.serviceWorker.controller });
        } else if (registration.installing) {
          registration.installing.addEventListener("statechange", (event) => {
            const sw = event.target as ServiceWorker;
            if (sw.state === "activated" && isMounted) {
              setState({ ready: true, controller: sw });
            }
          });
        }
      } catch (error) {
        console.error("Service worker registration failed", error);
      }
    };

    register();

    return () => {
      isMounted = false;
    };
  }, []);

  return <>{children}</>;
}

export function cacheTrack(url: string) {
  if (typeof window === "undefined") return;
  if (!navigator.serviceWorker?.controller) {
    console.warn("Service worker controller is not ready");
    return;
  }
  navigator.serviceWorker.controller.postMessage({
    type: "CACHE_TRACK",
    url
  });
}

export async function isTrackCached(url: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const cacheNames = await caches.keys();
  for (const cacheName of cacheNames) {
    const cache = await caches.open(cacheName);
    const match = await cache.match(url);
    if (match) {
      return true;
    }
  }
  return false;
}

export async function removeTrackFromCache(url: string) {
  if (typeof window === "undefined") return;
  const cacheNames = await caches.keys();
  await Promise.all(
    cacheNames.map(async (cacheName) => {
      const cache = await caches.open(cacheName);
      await cache.delete(url);
    })
  );
}
