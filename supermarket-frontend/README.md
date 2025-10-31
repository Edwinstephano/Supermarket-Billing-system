# Frontend — React (Vite)

React frontend for the Supermarket Billing application.

---

## Stack
- **React 18**
- **Vite**
- **Redux Toolkit** + **React Redux**
- **React Router**
- **TailwindCSS**
- Utilities: `axios`, `react-hot-toast`, `jspdf`, `jspdf-autotable`, `lucide-react`

## Scripts
Available in `supermarket-frontend/package.json`:
- `npm run dev` — start development server (usually `http://localhost:5173`)
- `npm run build` — production build
- `npm run preview` — preview production build

## Quick Start
1) Install dependencies
```bash
npm install
```
2) Start dev server
```bash
npm run dev
```
3) API base
- Backend runs at `http://localhost:8000/`
- Use API base `http://localhost:8000/api/` in your API client configuration

## Environment
If the app uses environment variables for API base, create `.env` with e.g.:
```
VITE_API_BASE=http://localhost:8000/api/
```
Then read it in code with `import.meta.env.VITE_API_BASE`.

## Notes
- Ensure CORS is allowed for `http://localhost:5173` in the backend (`CORS_ALLOWED_ORIGINS`).
- After building, static files are output to `dist/`.
