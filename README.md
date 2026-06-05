# Fire Panel Training Simulator

A practical browser-based MVP for a BOSCH-style fire alarm control panel training simulator. It provides selectable generic Bosch-inspired panel profiles, scenario-driven events, status LEDs, a touchscreen-style display, soft keys, fixed controls, keypad interactions, guided training checklists, remote support hints, and an event/operation log.

## Safety Disclaimer

SIMULATION ONLY - NO CONNECTION TO A REAL FIRE ALARM SYSTEM

This application is strictly a training and remote support visualization tool. It does not connect to, control, replace, certify, or interfere with any real fire alarm system.

The included panel profiles are functional approximations for training and support. They are not exact certified replicas and do not copy protected Bosch artwork, logos, or proprietary industrial design.

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deployment Notes

The app is a static Vite React app with no backend dependency. It can be hosted on a static web host such as Azure Static Web Apps, GitHub Pages, or a SharePoint-linked web app.

For deeper SharePoint integration, the React components and TypeScript simulator model can later be converted into a SharePoint Framework React web part.

## Included Profiles

- BOSCH FPA-5000 style
- BOSCH FPA-1200 style
- BOSCH AVENAR panel 8000 style
- BOSCH AVENAR panel 2000 style
- BOSCH AVENAR keypad 8000 style
