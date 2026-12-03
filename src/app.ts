import express from "express";
import healthRouter from "./routes/health.routes";
import pasteRouter from "./routes/paste.routes";
import pasteViewRouter from "./routes/paste-view.routes";

const app = express();
app.set("trust proxy", 1);
app.use(express.static("public"));

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).send("Pastebin Lite API is running!");
});

app.use("/api", healthRouter);
app.use("/api", pasteRouter);
app.use("/", pasteViewRouter);

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      error: "Invalid JSON"
    });
  }

  return res.status(500).json({
    error: "Internal server error"
  });
});
export default app;