import AccountCard from "./AccountCard"

function formatCurrency(amount, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency
  }).format(Number(amount) || 0)
}

export default function Dashboard({
  user,
  accounts,
  transferForm,
  setTransferForm,
  fundingForm,
  setFundingForm,
  onRefreshAccounts,
  onCreateAccount,
  onTransferSubmit,
  onFundingSubmit,
  onLogout,
  isAccountsLoading,
  isCreatingAccount,
  isTransferLoading,
  isFundingLoading
}) {
  function updateTransferField(event) {
    setTransferForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }))
  }

  function regenerateKey() {
    setTransferForm((current) => ({
      ...current,
      idempotencyKey: window.crypto?.randomUUID?.() || `ledger-${Date.now()}`
    }))
  }

  function updateFundingField(event) {
    setFundingForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }))
  }

  function regenerateFundingKey() {
    setFundingForm((current) => ({
      ...current,
      idempotencyKey: window.crypto?.randomUUID?.() || `ledger-${Date.now()}`
    }))
  }

  return (
    <section className="dashboard">
      <div className="panel operator-panel">
        <div className="panel-head">
          <div>
            <p className="kicker">Session</p>
            <h2>{`${user?.name || "Operator"}'s workspace`}</h2>
          </div>
          <button className="ghost" type="button" onClick={onLogout}>
            Logout
          </button>
        </div>

        <div className="operator-meta">
          <div>
            <span>Operator</span>
            <strong>{user?.name || "-"}</strong>
          </div>
          <div>
            <span>Email</span>
            <strong>{user?.email || "-"}</strong>
          </div>
          <div>
            <span>Workspace</span>
            <strong>React single-origin app</strong>
          </div>
        </div>
      </div>

      <div className={user?.systemUser ? "dashboard-grid dashboard-grid-system" : "dashboard-grid"}>
        <section className="panel accounts-panel">
          <div className="panel-head">
            <div>
              <p className="kicker">Accounts</p>
              <h2>Managed accounts</h2>
            </div>
            <div className="row-actions">
              <button className="ghost" disabled={isAccountsLoading} type="button" onClick={onRefreshAccounts}>
                {isAccountsLoading ? "Refreshing..." : "Refresh"}
              </button>
              <button className="primary" disabled={isCreatingAccount} type="button" onClick={onCreateAccount}>
                {isCreatingAccount ? "Creating..." : "Create account"}
              </button>
            </div>
          </div>

          <div className="inline-note">
            {accounts.length ? `${accounts.length} account${accounts.length === 1 ? "" : "s"} loaded.` : "No accounts available yet."}
          </div>

          <div className="accounts-list">
            {accounts.map((account) => (
              <AccountCard
                key={account._id}
                account={account}
                onSelect={() =>
                  setTransferForm((current) => ({
                    ...current,
                    fromAccount: account._id
                  }))
                }
              />
            ))}
          </div>
        </section>

        <section className="panel transfer-panel">
          <div className="panel-head">
            <div>
              <p className="kicker">Transfer</p>
              <h2>{user?.systemUser ? "Move funds from system account" : "Submit payment"}</h2>
            </div>
          </div>

          <form className="stack" onSubmit={onTransferSubmit}>
            <div className="field">
              <label htmlFor="fromAccount">From account</label>
              <select
                id="fromAccount"
                name="fromAccount"
                value={transferForm.fromAccount}
                onChange={updateTransferField}
                required
              >
                <option value="" disabled>
                  Select an account
                </option>
                {accounts.map((account) => (
                  <option key={account._id} value={account._id}>
                    {`${account._id} | ${formatCurrency(account.balance, account.currency)}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="toAccount">To account</label>
              <input
                id="toAccount"
                name="toAccount"
                type="text"
                value={transferForm.toAccount}
                onChange={updateTransferField}
                placeholder="Destination account id"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="amount">Amount</label>
              <input
                id="amount"
                name="amount"
                type="number"
                min="1"
                step="0.01"
                value={transferForm.amount}
                onChange={updateTransferField}
                placeholder="5000"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="idempotencyKey">Idempotency key</label>
              <div className="inline-input">
                <input
                  id="idempotencyKey"
                  name="idempotencyKey"
                  type="text"
                  value={transferForm.idempotencyKey}
                  onChange={updateTransferField}
                  required
                />
                <button className="ghost small" type="button" onClick={regenerateKey}>
                  Regenerate
                </button>
              </div>
            </div>

            <button className="primary" disabled={isTransferLoading || !accounts.length} type="submit">
              {isTransferLoading ? "Processing..." : "Submit transfer"}
            </button>
          </form>
        </section>

        {user?.systemUser ? (
          <section className="panel funding-panel">
            <div className="panel-head">
              <div>
                <p className="kicker">System Funding</p>
                <h2>Mint initial funds</h2>
              </div>
            </div>

            <form className="stack" onSubmit={onFundingSubmit}>
              <div className="inline-note">
                This path bypasses balance restrictions and credits an active account from the system user.
              </div>

              <div className="field">
                <label htmlFor="fundingToAccount">To account</label>
                <input
                  id="fundingToAccount"
                  name="toAccount"
                  type="text"
                  value={fundingForm.toAccount}
                  onChange={updateFundingField}
                  placeholder="Destination account id"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="fundingAmount">Amount</label>
                <input
                  id="fundingAmount"
                  name="amount"
                  type="number"
                  min="1"
                  step="0.01"
                  value={fundingForm.amount}
                  onChange={updateFundingField}
                  placeholder="10000"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="fundingIdempotencyKey">Idempotency key</label>
                <div className="inline-input">
                  <input
                    id="fundingIdempotencyKey"
                    name="idempotencyKey"
                    type="text"
                    value={fundingForm.idempotencyKey}
                    onChange={updateFundingField}
                    required
                  />
                  <button className="ghost small" type="button" onClick={regenerateFundingKey}>
                    Regenerate
                  </button>
                </div>
              </div>

              <button className="primary" disabled={isFundingLoading} type="submit">
                {isFundingLoading ? "Funding..." : "Add initial funds"}
              </button>
            </form>
          </section>
        ) : null}
      </div>
    </section>
  )
}
