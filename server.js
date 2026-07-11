require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("Missing MONGO_URI environment variable. Please set it in .env or your deployment environment.");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  });

const giftSchema = new mongoose.Schema({
  giftChoice: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Gift = mongoose.model("Gift", giftSchema);

app.post("/submit-gift", async (req, res) => {
  const { giftChoice } = req.body;

  if (!giftChoice) {
    return res.status(400).json({
      success: false,
      message: "giftChoice is required",
    });
  }

  try {
    const gift = new Gift({ giftChoice });
    await gift.save();

    res.json({
      success: true,
      message: "Gift choice saved",
    });
  } catch (error) {
    console.error("Error saving gift:", error);
    res.status(500).json({
      success: false,
      message: "Server error while saving gift",
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
