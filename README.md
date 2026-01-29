# 📄 Document Management System (DMS)

A modern, full-stack document management system built with a **monorepo architecture**, featuring **nested folder support**, **real-time search**, and a clean **SaaS-style dashboard UI**.

---

## 🛠️ Essential Local Setup

Follow these steps to get the project running on your local machine.

### 📋 Prerequisites

- **Node.js** (v18 or higher)
- **MySQL** (v8.0 or higher)

---

### 1️⃣ Database Configuration

You need to create the database and tables before the backend can start.

**SQL Schema:**
Create a database named `dms` and run the schema found at:
`packages/backend/src/db/schema.sql`

**Quick Command (using MySQL CLI):**
```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS dms;"
mysql -u root -p dms < packages/backend/src/db/schema.sql
```

---

### 2️⃣ Environment Variables

Configure your credentials in the respective packages.

#### Backend (`packages/backend/.env`)
Create a `.env` file in the backend folder:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=dms
PORT=5000
```

#### Frontend (`packages/frontend/.env.local`)
Create a `.env.local` file in the frontend folder:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

### 3️⃣ Install & Build

From the **root directory**, run:

```bash
# Install dependencies
npm install
# OR
yarn install

# Build the shared package (Required)
cd packages/shared
npm run build # or yarn build
cd ../..
```

---

### 4️⃣ Start Application

Run the frontend and backend in separate terminals from the project root:

```bash
# Terminal 1 - Frontend
npm run frontend # or yarn frontend

# Terminal 2 - Backend
npm run backend # or yarn backend
```

- **Frontend:** [http://localhost:3000](http://localhost:3000)
- **Backend API:** [http://localhost:5000/api](http://localhost:5000/api)

---

## 📂 Project Structure

```
document/
├── packages/
│   ├── shared/     → Shared TypeScript types, Zod schemas, and utilities
│   ├── backend/    → Express.js API with strict DTO validation
│   └── frontend/   → Next.js 13+ (App Router), Tailwind CSS, Lucide Icons
├── package.json
└── README.md
```

---

## 🏗️ Architecture & Best Practices

This project adheres to modern software engineering standards:

- **Monorepo Architecture**: Efficiently manages multiple packages in a single repository.
- **Type Safety**: The `shared` package ensures **End-to-End Type Safety**. DTOs (Data Transfer Objects) defined in `shared` are used by both the Frontend (for API calls) and Backend (for validation), preventing data inconsistencies.
- **Component Modularity**: The frontend is built with small, reusable, and self-contained components (e.g., `DocumentTable`, `Modal`, `Pagination`) to improve maintainability and readability.
- **Strict Validation**: Zod is used for runtime schema validation on the backend to ensure data integrity.

---

## 🧪 Quick Test

1.  **Add Folder**: Create a new folder (e.g., "Invoices").
2.  **Upload File**: Select a file to "upload" (simulated metadata storage).
3.  **Edit & Organize**: Click the "three dots" menu to **Edit** names/descriptions.
4.  **Delete**: Try deleting a folder to see the **Safety Confirmation Modal** (prevents accidental deletion of sub-contents).
5.  **Search & Navigate**: Use the search bar for real-time filtering and pagination to manage large datasets.

---

## 🐛 Troubleshooting

| Issue | Resolution |
|-------|------------|
| **Backend fails to start** | Ensure MySQL is running and `.env` credentials are correct. |
| **"Module not found: shared"** | Re-run `npm run build` inside `packages/shared`. |
| **Frontend shows no data** | Verify the backend is running and the database tables exist. |

