# GlobalSkill Frontend

A modern React + Vite + Tailwind CSS web application.

## Features

- Fast development with Vite
- Component-based UI with React
- Responsive design using Tailwind CSS
- Routing with React Router
- Auth flow with localStorage token
- API requests via Axios
- ESLint integration
- Vietnamese font support (Be Vietnam Pro, Google Fonts)
- Custom 404 Not Found page

## Getting Started

### 1. Clone the repository

```sh
git clone https://github.com/your-username/global-skill-frontend.git
cd global-skill-frontend
```

### 2. Install dependencies

```sh
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```
VITE_API_BASE_URL=http://localhost:8080/
```

### 4. Start the development server

```sh
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173) by default.

## Project Structure

```
src/
├── apis/              # Axios API clients
├── components/        # Reusable UI components
├── constants/         # App-wide constants
├── layouts/           # Layout components (Header, Footer, etc.)
├── pages/             # Page components (Home, Auth, NotFound, etc.)
├── routes/            # React Router route configs
├── styles/            # Global styles (Tailwind, custom CSS)
└── main.jsx           # App entry point
```

## Scripts

- `npm run dev` – Start development server
- `npm run build` – Build for production
- `npm run preview` – Preview production build
- `npm run lint` – Run ESLint

## Customization

- Change API URL: Edit `VITE_API_BASE_URL` in `.env`
- Change theme/colors: Edit `tailwind.config.js` and `src/index.css`
- Add new pages: Create new components in `src/pages/` and add routes in `src/routes/`

## License

This project is licensed under the MIT License.

---

Made by the GlobalSkill Frontend Team.