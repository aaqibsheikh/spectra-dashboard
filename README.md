## Spectra Monitor

Production-ready dashboard for Spectra pools, yields, and portfolios.

### Setup

1) Install deps

```bash
pnpm i
```

2) Create `.env.local`

```bash
cp .env.local.example .env.local
```

Required vars:

- `NEXT_PUBLIC_SPECTRA_CLIENT_ID`
- `NEXT_PUBLIC_SPECTRA_SOURCE`

### Run dev

```bash
pnpm dev
```

Open `http://localhost:3000`.

Mock mode has been removed. The app always calls the live Spectra API.

### Build

```bash
pnpm build && pnpm start
```


