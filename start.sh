#!/bin/bash
echo "Starting Bureaucracy Breaker..."

# Start Backend in background
echo "Starting Backend on port 8000..."
cd backend
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

# Start Frontend
echo "Starting Frontend on port 5173..."
cd frontend
npm run dev
