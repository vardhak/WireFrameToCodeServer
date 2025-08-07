// server.js
const express = require("express");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const cors = require('cors');
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Allow frontend origin
app.use(cors({
    origin: process.env.FRONTEND_URL, // ✅ your Vite frontend URL
    credentials: true                // if using cookies or auth headers
}));

app.use(express.json());

app.use("/users", userRoutes);

app.use("/api",require("./routes/cloudUpload"))

app.use("/api/wirecode",require("./routes/wirecodeRoutes"))

app.use("/api/aiModel",require("./routes/openAiRouter"))

// Example route
app.get("/", (req, res) => {
    res.send("API is running...");
});

// Connect to DB and start server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
});
