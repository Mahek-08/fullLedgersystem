import { useEffect, useState } from "react"
import AuthPanel from "./components/AuthPanel"
import Dashboard from "./components/Dashboard"
import FeedbackBanner from "./components/FeedbackBanner"
import HeroPanel from "./components/HeroPanel"
import { createAccount, getAccounts, getBalance, login, logout, register, submitInitialFunds, submitTransfer } from "./lib/api"
import { clearStoredSession, getStoredSession, setStoredSession } from "./lib/storage"

function createIdempotencyKey() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID()
  }

  return `ledger-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function createInitialTransferForm() {
  return {
    fromAccount: "",
    toAccount: "",
    amount: "",
    idempotencyKey: createIdempotencyKey()
  }
}

function createInitialFundingForm() {
  return {
    toAccount: "",
    amount: "",
    idempotencyKey: createIdempotencyKey()
  }
}

export default function App() {
  const storedSession = getStoredSession()
  const [authMode, setAuthMode] = useState("login")
  const [session, setSession] = useState(storedSession)
  const [accounts, setAccounts] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [isAccountsLoading, setIsAccountsLoading] = useState(false)
  const [isAuthLoading, setIsAuthLoading] = useState(false)
  const [isCreatingAccount, setIsCreatingAccount] = useState(false)
  const [isTransferLoading, setIsTransferLoading] = useState(false)
  const [transferForm, setTransferForm] = useState(createInitialTransferForm)
  const [fundingForm, setFundingForm] = useState(createInitialFundingForm)
  const [isFundingLoading, setIsFundingLoading] = useState(false)

  useEffect(() => {
    if (storedSession.token) {
      void refreshAccounts(storedSession.token)
    }
  }, [])

  async function handleAuthSubmit(formValues) {
    setIsAuthLoading(true)

    try {
      const data = authMode === "register" ? await register(formValues) : await login(formValues)
      const nextSession = { token: data.token, user: data.user }
      setSession(nextSession)
      setStoredSession(nextSession)
      setFeedback({
        type: "success",
        message: authMode === "register" ? "Operator registered successfully." : "Signed in successfully."
      })
      setTransferForm(createInitialTransferForm())
      setFundingForm(createInitialFundingForm())
      await refreshAccounts(nextSession.token)
    } catch (error) {
      setFeedback({ type: "error", message: error.message })
    } finally {
      setIsAuthLoading(false)
    }
  }

  async function refreshAccounts(tokenOverride) {
    const token = tokenOverride || session.token
    if (!token) {
      return
    }

    setIsAccountsLoading(true)

    try {
      const data = await getAccounts(token)
      const hydratedAccounts = await Promise.all(
        (data.accounts || []).map(async (account) => {
          try {
            const balanceData = await getBalance(token, account._id)
            return { ...account, balance: balanceData.balance ?? 0 }
          } catch {
            return { ...account, balance: 0 }
          }
        })
      )

      setAccounts(hydratedAccounts)
      setTransferForm((current) => ({
        ...current,
        fromAccount: current.fromAccount || hydratedAccounts[0]?._id || ""
      }))
    } catch (error) {
      handleUnauthorized(error)
      setFeedback({ type: "error", message: error.message })
    } finally {
      setIsAccountsLoading(false)
    }
  }

  async function handleCreateAccount() {
    setIsCreatingAccount(true)

    try {
      await createAccount(session.token)
      setFeedback({ type: "success", message: "Account created successfully." })
      await refreshAccounts()
    } catch (error) {
      handleUnauthorized(error)
      setFeedback({ type: "error", message: error.message })
    } finally {
      setIsCreatingAccount(false)
    }
  }

  async function handleTransferSubmit(event) {
    event.preventDefault()
    setIsTransferLoading(true)
    setFeedback({
      type: "info",
      message: "Transfer submitted. This backend intentionally waits about 15 seconds before completion."
    })

    try {
      const payload = {
        ...transferForm,
        amount: Number(transferForm.amount)
      }

      const data = await submitTransfer(session.token, payload)
      setFeedback({ type: "success", message: data.message || "Transfer completed successfully." })
      setTransferForm((current) => ({
        ...current,
        toAccount: "",
        amount: "",
        idempotencyKey: createIdempotencyKey()
      }))
      await refreshAccounts()
    } catch (error) {
      handleUnauthorized(error)
      setFeedback({ type: "error", message: error.message })
    } finally {
      setIsTransferLoading(false)
    }
  }

  async function handleFundingSubmit(event) {
    event.preventDefault()
    setIsFundingLoading(true)
    setFeedback({
      type: "info",
      message: "System funding submitted. This route can mint initial funds for any active account."
    })

    try {
      const payload = {
        ...fundingForm,
        amount: Number(fundingForm.amount)
      }

      const data = await submitInitialFunds(session.token, payload)
      setFeedback({ type: "success", message: data.message || "Initial funds added successfully." })
      setFundingForm(createInitialFundingForm())
      await refreshAccounts()
    } catch (error) {
      handleUnauthorized(error)
      setFeedback({ type: "error", message: error.message })
    } finally {
      setIsFundingLoading(false)
    }
  }

  async function handleLogout() {
    try {
      await logout(session.token)
    } catch {
      // Local state should still be cleared.
    }

    setSession({ token: "", user: null })
    setAccounts([])
    setTransferForm(createInitialTransferForm())
    setFundingForm(createInitialFundingForm())
    clearStoredSession()
    setFeedback({ type: "info", message: "Session cleared." })
  }

  function handleUnauthorized(error) {
    if (error.status === 401) {
      setSession({ token: "", user: null })
      setAccounts([])
      clearStoredSession()
    }
  }

  return (
    <div className="shell">
      <HeroPanel />

      <main className="workspace">
        {!session.token ? (
          <AuthPanel
            mode={authMode}
            onModeChange={setAuthMode}
            onSubmit={handleAuthSubmit}
            isLoading={isAuthLoading}
          />
        ) : (
          <Dashboard
            user={session.user}
            accounts={accounts}
            transferForm={transferForm}
            setTransferForm={setTransferForm}
            onRefreshAccounts={refreshAccounts}
            onCreateAccount={handleCreateAccount}
            onTransferSubmit={handleTransferSubmit}
            onFundingSubmit={handleFundingSubmit}
            onLogout={handleLogout}
            isAccountsLoading={isAccountsLoading}
            isCreatingAccount={isCreatingAccount}
            isTransferLoading={isTransferLoading}
            fundingForm={fundingForm}
            setFundingForm={setFundingForm}
            isFundingLoading={isFundingLoading}
          />
        )}

        <FeedbackBanner feedback={feedback} />
      </main>
    </div>
  )
}
