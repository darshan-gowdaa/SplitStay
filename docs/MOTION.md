# Motion System

Implemented via [Motion](https://motion.dev/docs/react) and `@m3e/web`'s native `motion` attribute (`expressive` / `standard`).

## Physics

- **Expressive** (default): Spring `{ type: "spring", stiffness: 350, damping: 29 }` for spatial movement (tab transition `y: 12 -> 0`, hero balance value update, snackbar icon pop).
- **Smooth (`standard`)**: Higher damping `{ stiffness: 350, damping: 40 }` for calmer response.
- **Off / Reduced Motion**: Respects both OS `prefers-reduced-motion: reduce` (`useReducedMotion()`) and explicit user setting `motion: "off"`. Sets `<MotionConfig reducedMotion="always">` and zeroes the **entire** `--md-sys-motion-duration-*` scale (`short1`–`extra-long4`) plus light-DOM CSS transitions/animations so M3E shadow DOM elements also stop animating.

## Guardrails

- No full-page opacity fades (prevents temporary contrast failures).
- Financial figures never interpolate misleading intermediate numbers — final exact INR value animates vertically in place while respecting discreet privacy mode.
- Animations never block input or delay navigation.
