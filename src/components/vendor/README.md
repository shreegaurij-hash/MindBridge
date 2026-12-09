# Vendor / Third-Party Component Integration Layer

This directory is reserved for thin adapter/wrapper components around third-party React UI or motion libraries (such as **React Bits**) when installed later.

## Guidelines
- Keep third-party library imports isolated inside `src/components/vendor/` rather than importing vendor components directly across pages or safety modules.
- Preserve MindBridge's Illustrated Garden design tokens (`src/styles/tokens.css`), reduced-motion rules, and accessible keyboard focus states in every wrapper.
- Never wrap crisis-safety controls (`src/safety/`, `CrisisOverridePanel`) in decorative or animation-dependent third-party components.
