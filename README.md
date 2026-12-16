# Ahona’s portfolio hero

Run `npm ci` and `npm run dev` for local development. Run `npm run lint` and `npm run build` before publishing. Use `npm run preview` to inspect the production build.

## Framer

Copy [PortfolioHero.tsx](framer/PortfolioHero.tsx) into a Framer code file. Select the instance and use the right-hand property panel. Set width to Fill and height to Fit Content. See the [integration guide](framer/README.md) for asset paths and preview checks.

| Property | Standalone build variable | Value |
| --- | --- | --- |
| Selected work | VITE_WORK_URL | Page, section or URL |
| Résumé | VITE_RESUME_URL | Public document URL |
| Email | VITE_CONTACT_EMAIL | Email address without mailto |
| LinkedIn | VITE_CONTACT_LINKEDIN | Profile URL |
| X | VITE_CONTACT_X | Profile URL |

Say hello always opens the contact popover. Empty destinations remain inactive. For the standalone app, copy .env.example to .env.local and restart Vite after edits. Production values must be available at build time. All five values are public. Framer settings are independent.

Other controls include Asset base, Allow audio, Full screen, Font family, Background, Heading, Body, Navigation, Title size, Body size, Body weight, Title weight, Line height, Paragraph gap, Footer gap, Max width, Top padding, Bottom padding and both gradient colors for computer, robotics, code, Chinese food, music and dog.
