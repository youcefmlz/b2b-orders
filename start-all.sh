#!/bin/bash
# Start both the Expo app and the backend server

# Start the backend server in the background
node server/index.js &
BACKEND_PID=$!
echo "Backend started with PID: $BACKEND_PID"

# Give it a moment to start
sleep 2

# Start Expo
EXPO_PACKAGER_PROXY_URL=https://$REPLIT_DEV_DOMAIN REACT_NATIVE_PACKAGER_HOSTNAME=$REPLIT_DEV_DOMAIN npx expo start

# If Expo exits, kill the backend
kill $BACKEND_PID 2>/dev/null
