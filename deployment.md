# VisionTrueBMI Deployment Guide

This guide describes how to deploy the VisionTrueBMI application to a production environment (e.g., VPS with Nginx).

## Architecture
- **Frontend**: Vite/React (Static SPA)
- **Backend**: FastAPI (Python Server)
- **Reverse Proxy**: Nginx (Recommended)

## Prerequisites
- A VPS (Ubuntu 20.04/22.04 recommended).
- Python 3.10+
- Node.js 18+

## 1. Backend Deployment

1.  **Clone & Setup**:
    ```bash
    cd /opt/visiontruebmi
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
    # Ensure detectron2 is installed (see main README)
    ```

2.  **Run with Gunicorn/Uvicorn**:
    Create a systemd service (`/etc/systemd/system/visiontrue_backend.service`):
    ```ini
    [Unit]
    Description=VisionTrue Backend
    After=network.target

    [Service]
    User=www-data
    WorkingDirectory=/opt/visiontruebmi
    ExecStart=/opt/visiontruebmi/venv/bin/uvicorn backend.main:app --host 0.0.0.0 --port 8000 --workers 4
    Restart=always

    [Install]
    WantedBy=multi-user.target
    ```
    Start it: `systemctl start visiontrue_backend`

## 2. Frontend Deployment

1.  **Build**:
    ```bash
    npm install
    npm run build
    ```
    This creates a `dist/` directory.

2.  **Serve with Nginx**:
    Configure Nginx (`/etc/nginx/sites-available/visiontrue`):
    ```nginx
    server {
        listen 80;
        server_name your-domain.com;

        root /opt/visiontruebmi/dist;
        index index.html;

        location / {
            try_files $uri $uri/ /index.html;
        }

        # Proxy API requests to FastAPI
        location /analyze {
            proxy_pass http://127.0.0.1:8000;
            client_max_body_size 50M; # Allow large image uploads
        }
    }
    ```
    Enable site: `ln -s ... sites-enabled/` and `nginx -t && systemctl restart nginx`.

## 3. Environment Variables
- Ensure strictly no hardcoded `localhost` in production code. Update `App.tsx` fetch URL to `/analyze` (relative) so it works through Nginx proxy, OR verify `.env` usage. 
- *Current `App.tsx` has `http://localhost:8000` hardcoded. For production, change this to `/analyze` or a configurable env var.*

## 4. Model Weights
- Ensure `models/` directory contains `densenet.py`, `senet.py`.
- Ensure trained `.pth` weights are present if not using the mock/random fallback.
