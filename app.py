from __future__ import annotations

import math
import sqlite3
from pathlib import Path

from flask import Flask, jsonify, render_template, request

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "loans.db"

app = Flask(__name__)


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS loan_applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                amount REAL NOT NULL,
                term_months INTEGER NOT NULL,
                annual_income REAL NOT NULL,
                purpose TEXT NOT NULL,
                status TEXT NOT NULL,
                annual_interest_rate REAL NOT NULL,
                monthly_payment REAL NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )


def estimate_interest_rate(amount: float, annual_income: float, term_months: int) -> float:
    debt_to_income = amount / max(annual_income, 1)
    base_rate = 6.0

    if debt_to_income > 0.5:
        base_rate += 3.0
    elif debt_to_income > 0.3:
        base_rate += 1.5

    if term_months > 48:
        base_rate += 1.0

    return round(base_rate, 2)


def calculate_monthly_payment(principal: float, annual_rate: float, term_months: int) -> float:
    monthly_rate = (annual_rate / 100) / 12
    if monthly_rate == 0:
        return round(principal / term_months, 2)

    numerator = principal * monthly_rate * math.pow(1 + monthly_rate, term_months)
    denominator = math.pow(1 + monthly_rate, term_months) - 1
    return round(numerator / denominator, 2)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/loans", methods=["GET"])
def get_loans():
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, full_name, email, amount, term_months, annual_income,
                   purpose, status, annual_interest_rate, monthly_payment, created_at
            FROM loan_applications
            ORDER BY created_at DESC
            """
        ).fetchall()

    return jsonify([dict(row) for row in rows])


@app.route("/api/loans", methods=["POST"])
def create_loan():
    payload = request.get_json(silent=True) or {}

    required_fields = [
        "full_name",
        "email",
        "amount",
        "term_months",
        "annual_income",
        "purpose",
    ]

    missing = [field for field in required_fields if field not in payload or payload[field] in ("", None)]
    if missing:
        return jsonify({"error": f"Missing required fields: {', '.join(missing)}"}), 400

    amount = float(payload["amount"])
    term_months = int(payload["term_months"])
    annual_income = float(payload["annual_income"])

    if amount <= 0 or term_months <= 0 or annual_income <= 0:
        return jsonify({"error": "Amount, term, and income must be greater than 0."}), 400

    annual_rate = estimate_interest_rate(amount, annual_income, term_months)
    monthly_payment = calculate_monthly_payment(amount, annual_rate, term_months)

    status = "Pre-Approved" if amount <= annual_income * 0.4 else "Manual Review"

    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO loan_applications (
                full_name, email, amount, term_months, annual_income,
                purpose, status, annual_interest_rate, monthly_payment
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload["full_name"].strip(),
                payload["email"].strip().lower(),
                amount,
                term_months,
                annual_income,
                payload["purpose"].strip(),
                status,
                annual_rate,
                monthly_payment,
            ),
        )
        loan_id = cursor.lastrowid

    return (
        jsonify(
            {
                "id": loan_id,
                "status": status,
                "annual_interest_rate": annual_rate,
                "monthly_payment": monthly_payment,
            }
        ),
        201,
    )


if __name__ == "__main__":
    init_db()
    app.run(debug=True, host="0.0.0.0", port=5000)
