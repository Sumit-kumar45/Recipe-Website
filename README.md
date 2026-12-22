# 🍽️ Hungry Monster — Enhanced Edition

### A Food & Recipe Discovery Web Application

Hungry Monster is a food and recipe discovery application originally developed as a college project in 2024.

This enhanced edition continues the original project with improvements to backend functionality, authentication, password security, session management and code quality.

The goal is to preserve the original concept while improving the implementation through practical development.

## ✨ Features

### 🍲 Recipe Discovery

- Search for meals using TheMealDB API.
- Dynamically display meal search results.
- View detailed recipe information.
- Explore ingredients and measurements.
- Watch available cooking tutorial videos.

### 🔐 User Authentication

- User registration and login.
- Email-based account identification.
- Secure password hashing using Node.js `crypto.scrypt`.
- Legacy SHA-512 password hash verification and migration.
- Server-side session authentication.
- MongoDB-backed session storage.
- Persistent login sessions.
- Secure logout and session destruction.

### 🛡️ Security Improvements

- Passwords are not stored as plain text.
- HTTP-only session cookies.
- SameSite cookie configuration.
- Session regeneration after successful login.
- Input validation.
- Unique email constraint in MongoDB.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Structure |
| CSS3 | Styling |
| Bootstrap 5 | Responsive layout |
| Tailwind CSS | Utility styling |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Server and routing |
| MongoDB | Database |
| MongoDB Node.js Driver | Database connectivity |
| express-session | Session management |
| connect-mongo | MongoDB session storage |
| TheMealDB API | Recipe information |
| Font Awesome | Icons |

## 📂 Project Structure

```text
Hungry-Monster/
├── public/
│   ├── images/
│   │   └── m.png
│   ├── index.html
│   ├── script.js
│   ├── style.css
│   └── output.css
├── .gitignore
├── index.js
├── package.json
├── package-lock.json
└── tailwind.config.js
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB local installation or MongoDB connection URI
- Git

### 1. Clone the enhanced branch

```bash
git clone -b feature/hungry-monster-polish https://github.com/Sumit-kumar45/Recipe-Website.git
```

### 2. Navigate to the project

```bash
cd Recipe-Website
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Configure the following environment variables before starting the application.

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 8000) |
| `MONGODB_URI` | MongoDB connection URI |
| `MONGODB_DB` | Database name (default: hungry) |
| `SESSION_SECRET` | Secret used to sign session cookies |
| `NODE_ENV` | Application environment |

Generate a secure session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Keep your session secret private. Never commit credentials or `.env` files to GitHub.

### 5. Start the application

```bash
npm run dev
```

### 6. Open in your browser

```text
http://localhost:8000
```

## 🔌 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/signup` | Register a new user |
| POST | `/login` | Authenticate a user |
| GET | `/me` | Check current login status |
| POST | `/logout` | Destroy the current session |
| GET | `/account` | Example protected route |

## 🗄️ Database

The application uses MongoDB for storing user account information and persistent login sessions.

**Database:** `hungry`

**Collections:**

- `users` — Stores user account information and password hashes.
- `sessions` — Stores server-side login sessions.

A unique index is created on user email addresses.

## 🧪 Tested Functionality

The following functionality has been manually tested:

- User registration.
- User login.
- Password verification.
- Session creation.
- Login persistence after refreshing the page.
- Profile display.
- Logout.
- Meal search and recipe details.

## 🔄 Original College Project

Hungry Monster was originally developed as a college project in 2024.

The original implementation remains preserved on the `main` branch.

**[Explore the Original 2024 Project](https://github.com/Sumit-kumar45/Recipe-Website/tree/main)**

This enhanced edition is maintained independently on `feature/hungry-monster-polish`. It is not intended to replace or merge into the original branch.

## 🚧 Future Improvements

- Modular backend architecture.
- Automated backend testing.
- Improved error handling and validation.
- Enhanced user profile functionality.
- Additional recipe discovery features.
- Production deployment improvements.

## 👨‍💻 Author

**Sumitraj Kumar**

- GitHub: [@Sumit-kumar45](https://github.com/Sumit-kumar45)

---

*Originally developed in 2024. Enhanced through continued development and learning.*
