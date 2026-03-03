# Client (React + TypeScript + Vite)

Frontend aplikacji "Weather Station Dashboard".

## Start (dev)

```bash
npm install
npm run dev
```

Domyślnie Vite proxy przekierowuje żądania `/api` i `/data` na backend `http://localhost:3000` (zobacz `vite.config.ts`).

## Build

```bash
npm run build
npm run preview
```

W produkcji backend serwuje statyczne pliki z `dist/`.
