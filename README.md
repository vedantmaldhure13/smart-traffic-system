# 🚥 Kinetic Command: Smart Traffic Optimization System

A high-performance, visually immersive Traffic Management Dashboard developed for the **Design and Analysis of Algorithms (DAA)** mini-project. This system demonstrates top-tier efficiency in urban pathfinding, signal optimization, and patrol routing.

## 🏗 Project Architecture
- **Backend**: Python (Flask) implementing core DAA algorithms from scratch.
- **Frontend**: React (Vite) with a modern dark-themed dashboard, glassmorphism, and Framer Motion animations.

## 🧠 DAA Algorithms Implemented
1. **Greedy Algorithm**: Signal timing optimization using a Max-Heap.
2. **Dijkstra’s Algorithm**: Single-Source Shortest Path (SSSP) for emergency routing.
3. **Bellman-Ford Algorithm**: SSSP with support for negative weights in interference zones.
4. **Floyd-Warshall Algorithm**: All-Pairs Shortest Path for global city synchronization.
5. **Branch & Bound (TSP)**: Optimal patrol route planning with pruning statistics.

---

## 🚀 Setup & Execution Instructions

### 1. Prerequisites
- **Python 3.12+**
- **Node.js 18+**
- **npm** (comes with Node.js)

### 2. Backend Setup (Flask)
```bash
cd backend
# (Optional) Create a virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`

# Install dependencies
pip install -r requirements.txt

# Run the backend
python app.py
```
> The backend will start on **http://127.0.0.1:5000**.

### 3. Frontend Setup (React)
Open a **new terminal window**:
```bash
cd frontend
# Install dependencies
npm install

# Run the frontend
npm run dev
```
> The frontend will start on **http://localhost:5173**.

---

## 📤 How to Share with Friends
To send this project to someone else, follow these steps:

1. **Delete heavy folders** (to keep the file small):
   - Delete `frontend/node_modules`
   - Delete `backend/__pycache__`
   - Delete any `.venv` folders.
2. **Zip the folder**:
   - Right-click the root `smart-traffic-system` folder and select **Compress/Zip**.
3. **Send the Zip file**.

The recipient just needs to follow the **Setup & Execution** steps above!

---
**Developed for DAA Mini-Project — 20/20 Standard.**
