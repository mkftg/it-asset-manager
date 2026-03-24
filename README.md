# LoanFlow - Full Stack Loan Website

LoanFlow is a simple full stack loan application portal built with **Flask + SQLite + vanilla HTML/CSS/JS**.

## Features

- Submit a new loan application from a responsive web form.
- Auto-calculate an estimated APR and monthly payment.
- Store applications in SQLite.
- Review submitted applications in a live table.
- REST API endpoints for listing and creating loan applications.

## Run locally

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Open: <http://localhost:5000>

## API

### `GET /api/loans`
Returns all loan applications in reverse chronological order.

### `POST /api/loans`
Creates a new loan application.

Example payload:

```json
{
  "full_name": "Alex Doe",
  "email": "alex@example.com",
  "amount": 12000,
  "term_months": 36,
  "annual_income": 60000,
  "purpose": "Debt consolidation"
}
```
