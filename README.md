# DocBharat

Doctor booking and telemedicine marketplace — initial web frontend scaffold.

## Included in this upload
- Responsive React + Vite web app.
- Five demo portal views: Patient, Doctor, Manager, Staff and Owner Admin.
- Patient-facing doctor directory and appointment request interface.
- Demo dashboard cards, quick actions and activity panels.
- Bengali/English language toggle (the current prototype changes the interface selector; full translation is still to be completed).

## Run locally
Requirements: Node.js 18+.

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

The production output is written to `dist/`.

## Deploy
- **Vercel:** Import this repository. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
- **Railway:** Deploy the repository as a Node service. Build command: `npm install && npm run build`. Start command: `npm run preview -- --host 0.0.0.0 --port $PORT`.

## Important implementation status
This repository is a frontend prototype, not a production healthcare service. The current interface does not provide real authentication, WhatsApp OTP, appointment persistence, payment processing, automatic doctor/platform split settlement, video calls, prescription signing, or secure medical-record storage. Those require backend APIs, approved providers, access controls, privacy/security review, and end-to-end testing before real patients use the platform.

Never commit passwords, API keys, service-role keys, OTP secrets, patient data, or other credentials to GitHub. Configure secrets in the deployment platform's environment-variable settings.
