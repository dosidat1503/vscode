#!/bin/bash

echo "Stopping AI Website Assistant"
echo "=============================="

# Kill servers using saved PIDs
if [ -f ".server_pids" ]; then
	PIDS=$(cat .server_pids)
	echo "Stopping servers (PIDs: $PIDS)..."
	kill $PIDS 2>/dev/null
	rm -f .server_pids
fi

# Fallback: kill by process name
echo "Cleaning up any remaining processes..."
pkill -f "content-fetcher.js" 2>/dev/null
pkill -f "python3 -m http.server 8000" 2>/dev/null

echo "All servers stopped"
