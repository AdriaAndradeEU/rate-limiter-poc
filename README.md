# 🛡️ Dynamic Rate Limiter PoC

> **Real-Time Traffic Control System with Token Bucket Architecture**

[![Next.js](https://img.shields.io/badge/Frontend-Next.js_14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Redis](https://img.shields.io/badge/Database-Redis-DC382D?style=for-the-badge&logo=redis)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Deploy-Docker-2496ED?style=for-the-badge&logo=docker)](https://www.docker.com/)

## 📖 Project Overview

This project is an advanced Proof of Concept (PoC) simulating a distributed API protection system. It implements the **Token Bucket** algorithm for Rate Limiting, featuring unique **On-the-fly configuration capabilities** without service restarts.

The system allows administrators to adjust request limits, time windows, and refill strategies in real-time, visualizing the immediate impact on connected user traffic.

### ✨ Key Features

*   **⚡ Dynamic Configuration:** Adjust Burst Capacity and Refill Rate instantly.
*   **📡 Real-Time Synchronization:** Uses **Server-Sent Events (SSE)** to sync state across multiple clients and the admin dashboard with sub-second latency.
*   **🛡️ Token Bucket Algorithm:** Robust implementation using atomic counters and Redis TTL (Fixed Window variant).
*   **🎨 Futuristic UI:** "Cyberpunk/Enterprise" style control dashboard with dynamic SVG charts and fluid Framer Motion animations.
*   **🐳 Containerized:** Full deployment with a single command using Docker Compose.

---

## 🏗️ Technical Architecture

The system follows a decoupled microservices architecture to ensure scalability and performance.

graph LR
User[User (Playground)] -- HTTP GET --> API[FastAPI Backend]
Admin[Admin (Dashboard)] -- HTTP POST --> API
API -- Read/Write --> Redis[(Redis Cache)]
API -- SSE Stream --> Admin
API -- SSE Stream --> User

text

### Technology Stack

| Component | Technology | Why this choice? |
| :--- | :--- | :--- |
| **Backend** | **FastAPI (Python)** | Native async performance (`async/await`) ideal for I/O tasks and native SSE support. |
| **Database** | **Redis** | In-memory storage with atomic operations (`INCR`, `EXPIRE`) essential for preventing race conditions in distributed rate limiting. |
| **Frontend** | **Next.js 14 (React)** | Server Components and optimized rendering. Modern global state management and routing. |
| **Styling** | **Tailwind CSS + Shadcn/UI** | Rapid development of consistent, accessible, and professional-looking interfaces. |
| **State** | **SSE + React Context** | Eliminates inefficient polling. The server "pushes" state changes to the client only when they occur. |

---

## 🚀 Installation & Setup

### Prerequisites
*   [Docker](https://www.docker.com/products/docker-desktop/) installed and running.
*   Git.

### Quick Start

1.  **Clone the repository:**
    ```
    git clone https://github.com/AdriaAndradeEU/rate-limiter-poc.git
    cd rate-limiter-poc
    ```

2.  **Launch the environment with Docker Compose:**
    This command builds the frontend and backend images and starts the Redis database.
    ```
    docker-compose up --build
    ```

3.  **Access the application:**
    *   🖥️ **Frontend (App):** [http://localhost:3000](http://localhost:3000)
    *   ⚙️ **Backend (Docs):** [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🎮 Usage Guide

The system consists of two main roles accessible from the Home Page:

### 1. 🛡️ Admin Dashboard (Control Room)
Here you have absolute power over the API configuration.
*   **Burst Capacity Slider:** Defines the maximum number of concurrent requests allowed (Bucket Size).
*   **Refill Window Slider:** Defines how long it takes for the bucket to refill (Refill Rate).
*   **Auto-Refill Switch:** 
    *   `ON`: Tokens regenerate automatically.
    *   `OFF`: "Fixed Quota" mode. Once spent, the user is blocked until a manual reset.
*   **Traffic Monitor:** Real-time chart displaying token consumption.

### 2. ⚡ User Playground (Simulation)
Simulates an end-user consuming the API.
*   Click **"SEND REQUEST"** repeatedly to spend tokens.
*   Watch the **Visual Token Bucket** empty out.
*   If you spend all tokens, you will receive a `429 Too Many Requests` error.
*   Observe how the configuration updates automatically if the Admin modifies it in the other tab.

---

## 🧠 Deep Dive: The Algorithm

We utilize a **Token Bucket** variant implemented via **Fixed Window Counter** with Redis:

1.  Each user (IP) has a key in Redis: `rate:127.0.0.1`.
2.  Every request increments this counter atomically (`INCR`).
3.  If it is the first request, an expiration time (`EXPIRE`) is set equal to the configured window.
4.  If the counter exceeds the configured `LIMIT`, the request is blocked.

**Why Redis?**
Redis is single-threaded for atomic operations. This guarantees that if 100 users hit the API in the same millisecond, the count remains accurate without race conditions or rate limit leaks.

---

## 📂 Project Structure

```
rate-limiter-poc/
├── backend/
│   ├── app/
│   │   ├── main.py          # API Endpoints & SSE logic
│   │   ├── middleware.py    # Core Rate Limiter Logic
│   │   └── deps.py          # Dependency Injection (Redis)
│   └── Dockerfile
├── frontend/
│   ├── app/                 # Pages (Next.js App Router)
│   ├── components/          # UI Components (Monitor, Visualizer)
│   ├── context/             # Global State & SSE Logic
│ 
└── docker-compose.yml       # Service Orchestration
```

---

## 🤝 Contribution

Pull Requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

1.  Fork the project
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

**Developed by Adrià Andrade**