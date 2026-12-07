#!/usr/bin/env bash
set -e
cd "$HOME/site"
git pull
cd api && npm ci --omit=dev
sudo systemctl restart guestbook
sleep 2
curl -fsS http://127.0.0.1:3000/api/health && echo " — deployed"
