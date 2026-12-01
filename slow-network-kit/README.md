# slow-network-kit

Detect online/offline status, slow connections, latency and stability.

## Install
```bash
npm install slow-network-kit
```

## Vanilla JS
```js
import { createNetworkMonitor } from 'slow-network-kit';

const monitor = createNetworkMonitor({ interval: 5000 });

monitor.on('offline', () => console.log('Offline!'));
monitor.on('slow', (s) => console.log('Slow network', s.latency));
monitor.on('recovered', () => console.log('Back to normal'));
```

## React
```jsx
import { useNetwork } from 'slow-network-kit/react';

function App() {
  const { online, slow, latency, quality } = useNetwork();
  if (!online) return <p>You are offline</p>;
  if (slow) return <p>Slow connection ({latency}ms)</p>;
  return <p>All good</p>;
}
```

## Next.js
```jsx
'use client';
import { useNetwork } from 'slow-network-kit/next';
```

## PWA
```js
import { createNetworkMonitor } from 'slow-network-kit';
import { bridgeToServiceWorker } from 'slow-network-kit/pwa';

bridgeToServiceWorker(createNetworkMonitor());
```
