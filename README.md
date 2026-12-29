# Gym Management Frontend
Web app for managing gyms, with separate screens for Super Admins, gym Admins and members. Built with React, TypeScript and Vite.
## Setup

You need Node.js 24 and the Gym Management backend (separate from this repo) running on http://localhost:5181.

```sh
git clone https://github.com/ravi-goswami-git/Gym-frontend.git
cd Gym-frontend
npm install
```

Create a `.env` file in the project root:

```
VITE_API_URL=http://localhost:5181
```

Then start the app and open http://localhost:5173:

```sh
npm run dev
```

For the first sign-in, use the Super Admin email and password from the backend's `.env`.

## Other commands

```sh
npm run lint     # check the code
npm run build    # production build in dist/
```

## Deploying

Set `VITE_API_URL` to the live backend before building, then host the `dist/` folder. The host must serve `index.html` for all routes, and the backend's `Cors:Origin` must match the site's address.
