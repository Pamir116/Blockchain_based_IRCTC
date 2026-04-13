const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/irctc-blockchain");

app.use("/api/kyc", require("./routes/kyc"));
app.use("/api/qr", require("./routes/qr"));

app.listen(5000, () => console.log("Backend running on port 5000"));
