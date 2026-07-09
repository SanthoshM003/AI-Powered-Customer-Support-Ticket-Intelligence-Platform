# AI-Based Customer Support Ticket Management System

An enterprise support ticketing starter for SaaS teams, banks, telecom providers, and software companies. Customers create tickets, AI predicts category, priority, and sentiment, and support teams manage routing, SLA risk, escalation, and analytics from a React dashboard.

## Architecture

```text
Customer
  |
React Dashboard
  |
Spring Boot REST API
  |
FastAPI AI Service
  |
NLP Classification Logic
```

## Features

- Customer registration and login-ready user model
- Ticket creation, listing, and status updates
- AI category prediction such as Payment, Network, Account, Software, or General
- AI priority prediction with sentiment detection
- SLA due-date calculation and breach monitoring
- Auto escalation for overdue or high-risk tickets
- Analytics dashboard for volume, priority, status, sentiment, and SLA health
- Email notification service placeholder for alerts

## Tech Stack

- Backend: Java, Spring Boot, Spring Security, Spring Data JPA, REST API
- Frontend: React, Vite
- Database: PostgreSQL by default, MySQL compatible with configuration changes
- AI: Python, FastAPI, lightweight NLP rules ready to replace with a trained model

## Run Locally

### AI Service

```bash
cd ai-service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Backend

Create a PostgreSQL database named `support_tickets`, then run:

```bash
cd backend
mvn spring-boot:run
```

The backend uses `http://localhost:8000/classify` for AI classification.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Main APIs

- `POST /api/users/register`
- `GET /api/users`
- `POST /api/tickets`
- `GET /api/tickets`
- `PUT /api/tickets/{id}/status`
- `POST /api/tickets/monitor-sla`
- `GET /api/analytics/summary`

## Database Tables

### users

- id
- name
- email
- password
- role

### tickets

- ticket_id
- customer_name
- customer_email
- description
- category
- priority
- sentiment
- status
- assigned_team
- escalated
- sla_due_date
- created_date
- updated_date
