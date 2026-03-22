const express = require("express")
const cookieParser = require("cookie-parser")
const path = require("path")



const app = express()
const frontendDistPath = path.resolve(__dirname, "../../frontend/dist")


app.use(express.json())
app.use(cookieParser())
app.use(express.static(frontendDistPath))

/**
 * - Routes required
 */
const authRouter = require("./routes/auth.routes")
const accountRouter = require("./routes/account.routes")
const transactionRoutes = require("./routes/transaction.routes")

/**
 * - Use Routes
 */

app.get("/", (req, res) => {
    res.sendFile(path.join(frontendDistPath, "index.html"))
})

app.use("/api/auth", authRouter)
app.use("/api/accounts", accountRouter)
app.use("/api/transactions", transactionRoutes)

app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(frontendDistPath, "index.html"))
})

module.exports = app
