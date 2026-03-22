import { useState } from "react"

const initialForm = {
  name: "",
  email: "",
  password: ""
}

export default function AuthPanel({ mode, onModeChange, onSubmit, isLoading }) {
  const [form, setForm] = useState(initialForm)
  const isRegister = mode === "register"

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    await onSubmit(form)
    setForm(initialForm)
  }

  return (
    <section className="panel auth-panel">
      <div className="panel-head">
        <div>
          <p className="kicker">Operator Access</p>
          <h2>Register or sign in</h2>
        </div>
        <div className="tabs">
          <button className={mode === "login" ? "tab active" : "tab"} onClick={() => onModeChange("login")} type="button">
            Login
          </button>
          <button className={mode === "register" ? "tab active" : "tab"} onClick={() => onModeChange("register")} type="button">
            Register
          </button>
        </div>
      </div>

      <form className="stack" onSubmit={handleSubmit}>
        {isRegister ? (
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" name="name" value={form.name} onChange={updateField} placeholder="Aarav Mehta" required />
          </div>
        ) : null}

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={updateField}
            placeholder="operator@ledger.local"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            minLength="6"
            value={form.password}
            onChange={updateField}
            placeholder="Minimum 6 characters"
            required
          />
        </div>

        <button className="primary" disabled={isLoading} type="submit">
          {isLoading ? (isRegister ? "Creating account..." : "Signing in...") : isRegister ? "Register" : "Login"}
        </button>
      </form>
    </section>
  )
}
