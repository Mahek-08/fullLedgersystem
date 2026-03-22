function formatCurrency(amount, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency
  }).format(Number(amount) || 0)
}

function formatDate(value) {
  if (!value) {
    return "-"
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value))
}

export default function AccountCard({ account, onSelect }) {
  return (
    <article className="account-card" onClick={onSelect}>
      <header>
        <div>
          <p className="kicker">Account</p>
          <h3>{account.currency} balance</h3>
          <p className="account-id">{account._id}</p>
        </div>
        <span className="status-pill">{account.status}</span>
      </header>

      <div className="account-meta">
        <div>
          <p className="kicker">Available balance</p>
          <div className="amount">{formatCurrency(account.balance, account.currency)}</div>
        </div>
        <div>
          <p className="kicker">Created</p>
          <strong>{formatDate(account.createdAt)}</strong>
        </div>
      </div>
    </article>
  )
}
