# Medibot Portal

Medibot is an AI-powered healthcare assistant and portal that helps users analyze symptoms, answer medical queries, book appointments, and track health.

## Features

- Symptom analysis and triage
- Medical query response
- Appointments and profile management
- Doctor discovery and emergency tools

## Run locally

1. Create/activate venv
2. Install dependencies:
   `pip install -r requirements.txt`
3. Start server:
   `python server.py`
4. Open:
   `http://127.0.0.1:5000`

## Key backend routes

- `POST /register`
- `POST /login`
- `POST /logout`
- `GET /api/me`
- `GET /api/appointments`
- `POST /api/appointments`
- `PUT /api/appointments/<id>`
- `DELETE /api/appointments/<id>`

## Notes

- SQLite database file is created under `instance/`.
- Session auth is required for appointment APIs.
- Doctor search uses dataset records from `instance/doctors_kaggle.json` (auto-download fallback via `kagglehub` if missing).
