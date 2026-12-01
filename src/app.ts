import express from "express";
import healthRouter from "./routes/health.routes";
import pasteRouter from "./routes/paste.routes";
import pasteViewRouter from "./routes/paste-view.routes";

const app = express();
app.use(express.static("public"));

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).send("Pastebin Lite API is running!");
});

app.use("/api", healthRouter);
app.use("/api", pasteRouter);
app.use("/", pasteViewRouter);

export default app;