# Mobile layout — reference devices

**Scope:** the **client** (player PWA) on phones. **Studio** is desktop-only and keeps full developer controls with no mode toggle.

We tune the client for two real phones used in the field:

| Device | CSS viewport (portrait) | Notes |
|--------|-------------------------|--------|
| **iPhone 11 Pro** | **375 × 812** | Notch: `safe-area-inset-top` ~44px, home indicator bottom ~34px. |
| **Redmi Note 15** | **360 × 797** (typical Chrome) | Taller 6.77″ panel; browser chrome often leaves **~730px** usable height. |

Both share a **narrow phone** width band (360–390px). We do **not** ship separate layouts per model; one fluid column must read well across that band.

## Layout choices

1. **Single column** — `max-width: 28rem` (~448px) shell, full width on phone. Content never assumes more than **360px** usable width after padding.
2. **Safe areas** — `viewport-fit=cover` + `env(safe-area-inset-*)` on header, footer, and modals (iPhone notch / home bar).
3. **Vertical space** — `100dvh` and a fixed bottom action bar; main content scrolls with padding reserved for the bar + safe inset.
4. **Touch** — Buttons and list rows target **44px** minimum height (iOS HIG; comfortable on Xiaomi too).
5. **Type** — `clamp()` on the adventure title so 360px and 375px stay balanced without overflow.
6. **Header** — Two-row grid on phones: title + menu/inventory on row 1, HP/damage/score on row 2 (avoids cramming three stat columns beside the title on 375px).

## How to check

Chrome DevTools device mode:

- iPhone 11 Pro (375 × 812)
- Custom **360 × 800** and **384 × 732** (Redmi-ish full screen vs browser viewport)

Safari on a real iPhone 11 Pro if available: confirm sticky footer clears the home indicator.

CSS tokens live in `src/app.css` under `:root` (`--app-max-width`, `--page-pad-x`, safe-area helpers).