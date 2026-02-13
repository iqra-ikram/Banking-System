# Modern Banking Application

A premium, secure, and modern banking application built with Next.js and FastAPI. Features a professional "Matte Obsidian" dark UI, real-time transaction history, and instant money transfers.



## 🚀 Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (Zinc Palette, Matte Dark Theme)
- **Components**: Shadcn UI, Lucide Icons
- **State Management**: Zustand (Persisted Auth)
- **HTTP Client**: Axios

### Backend
- **Framework**: FastAPI (Python)
- **Database**: In-memory (resets on restart)
- **Validation**: Pydantic
- **Server**: Uvicorn

## ✨ Features

- **🔐 Secure Authentication**: Login and Registration system with PIN protection.
- **📊 Real-time Dashboard**: View live balance, recent activity, and quick actions.
- **💸 Instant Transfers**: Send money to other users instantly with zero latency.
- **📜 Transaction History**: Track incoming and outgoing payments with detailed timestamps.
- **📱 Responsive Design**: Fully optimized for desktop and mobile devices.
- **🎨 Matte Obsidian Theme**: A professional, high-contrast dark theme with no gradients.

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- Python (v3.8+)

### 1. Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd backend
# Install dependencies (create a virtual env recommended)
uv add fastapi uvicorn pydantic

# Run the server
uv run main.py
```
The backend API will start at `http://localhost:8000`.

### 2. Frontend Setup
Navigate to the frontend directory and start the development server:
```bash
cd frontend
# Install dependencies
npm install

# Run the dev server
npm run dev
```
The application will be available at `http://localhost:3000`.

## 👤 Default Users (For Testing)

| Username | PIN  | Initial Balance |
|----------|------|-----------------|
| **Alice**| 1234 | $5,000          |
| **Bob**  | 5678 | $3,000          |
| **Charlie**| 9012| $1,000         |

*Note: You can also register new users via the Sign Up form.*

## 🎨 Design System

**Theme**: Matte Obsidian
- **Background**: `Zinc-950` (Solid Dark)
- **Cards**: `Zinc-900` (Matte Finish)
- **Accent**: `Blue-600` (Electric Blue)
- **Typography**: Geist / Inter
- **Philosophy**: No gradients, high contrast, professional matte finish.

## 📂 Project Structure

```
banking/
├── backend/                 # FastAPI Backend
│   ├── main.py             # API Endpoints & Logic
│   ├── test_api.py         # API Test Script
│   └── ...
├── frontend/               # Next.js Frontend
│   ├── src/
│   │   ├── app/            # Pages (Dashboard, Login)
│   │   ├── components/     # UI Components (GlassCard, Sidebar)
│   │   ├── lib/            # Utilities (API, Store)
│   │   └── ...
│   └── ...
└── README.md               # Project Documentation
```

---
*Built with ❤️ by Iqra*
