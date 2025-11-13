#!/bin/bash

echo "Starting AI Website Assistant"
echo "==============================="

# Check if Node.js is available
if ! command -v node &> /dev/null; then
	echo "ERROR: Node.js is not installed"
	exit 1
fi

# Check if Python is available
if ! command -v python3 &> /dev/null; then
	echo "ERROR: Python3 is not installed"
	exit 1
fi

# Check dependencies
echo "Checking dependencies..."
if [ ! -d "node_modules" ]; then
	echo "Installing dependencies..."
	npm install express cors node-fetch@2 jsdom
fi

# Start content fetcher server
echo "Starting content fetcher server..."
nohup node content-fetcher.js > /dev/null 2>&1 &
CONTENT_FETCHER_PID=$!
sleep 2

# Test if content fetcher is running
if curl -s http://localhost:3002/api/fetch-website?url=https://example.com > /dev/null 2>&1; then
	echo "SUCCESS: Content fetcher server running on port 3002"
else
	echo "ERROR: Failed to start content fetcher server"
	exit 1
fi

# Start demo server
echo "Starting demo server..."
nohup python3 -m http.server 8000 > /dev/null 2>&1 &
DEMO_SERVER_PID=$!
sleep 2

# Test if demo server is running
if curl -s http://localhost:8000 > /dev/null 2>&1; then
	echo "SUCCESS: Demo server running on port 8000"
else
	echo "ERROR: Failed to start demo server"
	exit 1
fi

echo ""
echo "AI Website Assistant is ready!"
echo "================================="
echo "Demo URL: http://localhost:8000/ai-website-assistant.html"
echo "Content API: http://localhost:3002/api/fetch-website"
echo ""
echo "Usage:"
echo "1. Open the demo URL in your browser"
echo "2. Enter your OpenAI API key"
echo "3. Load any website (e.g., vnexpress.net)"
echo "4. Chat with AI about the content"
echo ""
echo "To stop servers:"
echo "kill $CONTENT_FETCHER_PID $DEMO_SERVER_PID"

# Save PIDs for cleanup
echo "$CONTENT_FETCHER_PID $DEMO_SERVER_PID" > .server_pids
