const loanForm = document.getElementById("loan-form");
const result = document.getElementById("result");
const loanTableBody = document.getElementById("loan-table-body");
const refreshButton = document.getElementById("refresh");

function currency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

async function fetchLoans() {
  const response = await fetch("/api/loans");
  const loans = await response.json();

  loanTableBody.innerHTML = "";
  loans.forEach((loan) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${loan.full_name}</td>
      <td>${currency(loan.amount)}</td>
      <td>${loan.term_months} months</td>
      <td>${loan.status}</td>
      <td>${loan.annual_interest_rate}%</td>
      <td>${currency(loan.monthly_payment)}</td>
      <td>${new Date(loan.created_at + "Z").toLocaleString()}</td>
    `;
    loanTableBody.appendChild(row);
  });
}

loanForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(loanForm).entries());

  const response = await fetch("/api/loans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const payload = await response.json();
  if (!response.ok) {
    result.textContent = payload.error || "Unable to submit application.";
    return;
  }

  result.textContent = `Application #${payload.id} is ${payload.status}. Estimated monthly payment: ${currency(payload.monthly_payment)} at ${payload.annual_interest_rate}% APR.`;
  loanForm.reset();
  fetchLoans();
});

refreshButton.addEventListener("click", fetchLoans);

fetchLoans();
