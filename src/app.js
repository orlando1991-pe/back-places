import express from "express";
import cors from "cors";
import placeRoutes from "./routes/place.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/places", placeRoutes);

export default app;