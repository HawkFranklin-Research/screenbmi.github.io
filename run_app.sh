#!/bin/bash
trap "kill 0" EXIT

echo "Starting VisionTrueBMI Backend..."
export PYTHONPATH=$PYTHONPATH:$(pwd)
python3 backend/main.py &

echo "Waiting for backend to initialize..."
sleep 2

echo "Starting Frontend..."
npm run dev -- --host &

wait
