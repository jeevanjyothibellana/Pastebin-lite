
import { Router, Request, Response } from "express";
import pool from "../config/database";

const router = Router();

router.get("/p/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    let currentTime = Date.now();

    if (process.env.TEST_MODE === "1") {
      const testTime = req.header("x-test-now-ms");

      if (testTime && Number.isFinite(Number(testTime))) {
        currentTime = Number(testTime);
      }
    }

    const result = await pool.query(
      `SELECT content
       FROM pastes
       WHERE id = $1
       AND (expires_at IS NULL OR expires_at > $2)
       AND (max_views IS NULL OR views < max_views)`,
      [id, new Date(currentTime)]
    );

    if (result.rows.length === 0) {
      return res.status(404).send("Paste not found or unavailable");
    }

    const content = String(result.rows[0].content)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

    return res.status(200).type("html").send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Pastebin Lite</title>
          <meta charset="UTF-8">
        </head>
        <body>
          <h1>Paste Content</h1>
          <pre>${content}</pre>
        </body>
      </html>
    `);

  } catch (error) {
    console.error(error);
    return res.status(500).send("Unable to display paste");
  }
});

export default router;
