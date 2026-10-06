export function watchServiceWorkerUpdates(
  serviceWorker: ServiceWorkerContainer,
  shouldReload: () => boolean,
  reload: () => void,
): () => void {
  const hadController = Boolean(serviceWorker.controller);
  let disposed = false;
  let reloaded = false;
  const onControllerChange = () => {
    if (disposed || !hadController || reloaded || !shouldReload()) return;
    reloaded = true;
    reload();
  };
  // Attach before registration/update, which can immediately activate a waiting worker.
  serviceWorker.addEventListener('controllerchange', onControllerChange);
  void (async () => {
    try {
      const registration = await serviceWorker.register('/sw.js', { updateViaCache: 'none' });
      if (!disposed) await registration.update();
    } catch {
      // PWA failure must not prevent ordinary login.
    }
  })();
  return () => {
    disposed = true;
    serviceWorker.removeEventListener('controllerchange', onControllerChange);
  };
}
