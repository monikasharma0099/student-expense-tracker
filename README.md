# 💰 Student Expense Tracker

> A full-stack finance web application for students to track expenses, view spending summaries, and manage budgets. Built with Node.js, Express, MongoDB, and vanilla JavaScript.

## ✨ Features

- **User Authentication** — Secure registration & login with JWT tokens and bcrypt password hashing
- **Expense Management** — Add, view, and delete expenses with title, amount, category, and date
- **Spending Dashboard** — Visual summary cards showing monthly totals, all-time totals, and expense counts
- **Category Breakdown** — Animated bar chart showing spending distribution across 8 categories
- **Monthly Totals** — Computed on the backend using MongoDB aggregation pipelines
- **Responsive UI** — Mobile-friendly design with instant DOM updates on add/delete (no page reload)
- **REST API** — Clean API architecture with protected routes

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (Mongoose ODM) |
| **Auth** | JWT (jsonwebtoken), bcryptjs |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **DevOps** | Docker Compose for MongoDB |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Docker)

### 1. Clone & Install
```bash
git clone https://github.com/YOUR_USERNAME/student-expense-tracker.git
cd student-expense-tracker
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
# Edit .env and set your MONGO_URI and JWT_SECRET
```

### 3. Start MongoDB (Docker)
```bash
docker-compose up -d
```

### 4. Run the App
```bash
npm start
# Or for development with auto-reload:
npm run dev
```

Open `http://localhost:5000`

## 📂 Project Structure

```
student-expense-tracker/
├── config/
│   └── db.js              # MongoDB connection
├── middleware/
│   └── auth.js            # JWT route protection
├── models/
│   ├── User.js             # User schema with bcrypt
│   └── Expense.js          # Expense schema
├── routes/
│   ├── auth.js             # Register & login endpoints
│   └── expenses.js         # CRUD + summary endpoints
├── public/
│   ├── index.html          # Dashboard
│   ├── login.html          # Login page
│   ├── register.html       # Registration page
│   ├── css/
│   │   └── style.css       # Responsive styles
│   └── js/
│       ├── auth.js         # Auth logic (login/register)
│       └── app.js          # Dashboard logic
├── server.js               # Express entry point
├── .env.example
├── docker-compose.yml
└── package.json
```

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login & get JWT |

### Expenses (Requires Bearer Token)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses` | Get all user expenses |
| POST | `/api/expenses` | Add new expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| GET | `/api/expenses/summary` | Get monthly & category summary |

## 🎨 UI Preview

- **Login/Register** — Clean gradient auth pages with form validation
- **Dashboard** — Summary cards, add-expense form, recent list, category bars
- **Instant Updates** — Add or delete expenses without page refresh
- **Responsive** — Works seamlessly on mobile and desktop

## 📄 License

MIT License — Built for students to manage their finances effectively.
