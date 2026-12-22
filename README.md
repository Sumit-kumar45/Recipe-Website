# 🍽️ Hungry Monster

### Food & Recipe Discovery Website | College Project — 2024

Hungry Monster is a food and recipe discovery website developed as a college project in 2024. The application allows users to search for meals, explore recipes, view ingredients and measurements, and access available cooking tutorial videos.

The project was developed to gain practical experience in frontend development, backend programming, API integration, database connectivity, and user authentication.

## ✨ Features

### 🍲 Recipe Discovery
- Search for meals using the [TheMealDB API](https://www.themealdb.com/).
- Dynamically display meal search results.
- View detailed recipe information.
- Explore recipe ingredients and measurements.
- Access available YouTube cooking tutorials.
- Display a message when no matching meals are found.

### 🔐 Basic User Authentication
- User registration and login.
- Email-based account identification.
- Password hashing using Node.js `crypto` and SHA-512.
- MongoDB-based user account storage.
- Basic login-state handling using browser cookies.

**Note:** This is the original educational implementation. Its authentication system uses unsalted SHA-512 password hashing and client-side cookies. It is not intended for production use.

### 📱 User Interface
- Responsive layout using Bootstrap.
- Utility-based styling with Tailwind CSS.
- Interactive recipe cards and detail popups.
- Font Awesome icons.
- Simple and accessible recipe search interface.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and layout |
| Bootstrap 5.2.3 | Responsive UI components |
| Tailwind CSS 3.4 | Utility-based styling |
| JavaScript | Frontend functionality and API integration |
| Node.js | Backend runtime |
| Express.js 4 | Server and API routes |
| MongoDB | User account database |
| MongoDB Node.js Driver | Database connectivity |
| TheMealDB API | Meal and recipe information |
| Font Awesome | Icons |
| Nodemon | Development server monitoring |
| Reload | Browser live-reload support |

## 📂 Project Structure

```text
Hungry Monster/
│
├── public/
│   ├── images/
│   │   └── m.png
│   ├── index.html
│   ├── script.js
│   ├── style.css
│   └── output.css
│
├── index.js
├── package.json
├── package-lock.json
├── pnpm-lock.yaml
│
└── node_modules/          # Installed dependencies (not for GitHub)
```

## ⚙️ Installation and Setup

### Prerequisites

- [Node.js](https://nodejs.org/)
- npm
- [MongoDB Community Server](https://www.mongodb.com/try/download/community)
- Git (optional)

### 1. Clone the repository

```bash
git clone https://github.com/Sumit-kumar45/Recipe-Website.git
```

### 2. Navigate to the project directory

```bash
cd Recipe-Website
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start MongoDB

Make sure your local MongoDB server is running.

The original application connects to:

```text
mongodb://0.0.0.0:27017
```

It uses the database named `hungry` and the collection `users`.

### 5. Start the development server

```bash
npm run dev
```

### 6. Open the application

Visit:

```text
http://localhost:8000
```

## 🔌 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/signup` | Register a new user |
| POST | `/login` | Authenticate an existing user |

## 🗄️ Database

The application uses MongoDB to store user account information.

**Database:** `hungry`

**Collection:**
- `users` — Stores registered email addresses and hashed passwords.

Recipe information is retrieved dynamically from TheMealDB API rather than being stored in the local MongoDB database.

## 🎓 Project Background

Hungry Monster was developed as a college project in 2024 as part of my learning journey in web development.

Through this project, I gained practical experience in:

- Building interactive user interfaces.
- Working with HTML, CSS, Bootstrap and Tailwind CSS.
- Developing backend functionality using Node.js and Express.js.
- Integrating third-party REST APIs.
- Connecting applications to MongoDB.
- Implementing basic user registration and login functionality.

## 🔄 Project Evolution

The original 2024 implementation is preserved on the `main` branch.

An enhanced edition is being developed separately, with improvements to authentication, password security, session management, backend validation and code organization.

**[Explore the Enhanced Edition](https://github.com/Sumit-kumar45/Recipe-Website/tree/feature/hungry-monster-polish)**

The enhanced edition is maintained independently and does not replace the original college project.

## 👨‍💻 Author

**Sumitraj Kumar**

- GitHub: [@Sumit-kumar45](https://github.com/Sumit-kumar45)

---

*Originally developed as a college project in 2024.*
