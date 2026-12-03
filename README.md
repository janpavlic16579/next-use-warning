# Conditional `use()` warning in `InnerLayoutRouter`

Minimal app: three links in the root layout. `/slow` is a dynamic page with a `loading.tsx`, a 300 ms delay and one client component.

## By hand

1. `pnpm install`, `pnpm dev`, open http://localhost:3000.
2. In DevTools, turn on "Disable cache" and throttle the network.
3. Click "Slow", then click "Slow" again just before the page finishes loading.
4. Look for the warning in the console. It depends on timing, so it may take several tries, each after a reload of `/`.

## Scripted

With `pnpm dev` running and Chrome installed:

```bash
node repro.mjs 32
```

The script delays static chunks by 200 ms, clicks "Slow", and clicks a second link 0 to 775 ms later. As a control, it repeats this with "Other" as the second link.
