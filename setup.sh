#!/bin/bash

echo "🚀 Setting up Modelia AI Studio..."
echo ""

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo ""

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

# Create .env file if it doesn't exist
if [ ! -f backend/.env ]; then
    echo "📝 Creating backend .env file..."
    cp backend/.env.example backend/.env
fi

# Create uploads directory
mkdir -p backend/uploads

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start the application:"
echo "  npm run dev           # Start both frontend and backend"
echo ""
echo "Or separately:"
echo "  npm run dev:backend   # Start backend only"
echo "  npm run dev:frontend  # Start frontend only"
echo ""
echo "Frontend will be available at: http://localhost:5173"
echo "Backend will be available at: http://localhost:3001"
