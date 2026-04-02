# Resqon Frontend

Scaffolded React + Vite app.

Run development server (after installing deps):

```powershell
cd frontend
npm install    # once, after dependency changes
npm run dev -- --host
```

The frontend now uses Tailwind CSS and React Router. The UI connects to a local backend at http://127.0.0.1:8000, so start the backend before logging in. User registration/login persists in memory on the API and is stored in localStorage on the client.
