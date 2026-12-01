
import { Router, Request, Response } from "express";
import { randomUUID } from "crypto";
import pool from "../config/database";

const router = Router();

router.post("/pastes", async (req: Request, res: Response) => {
  try {
    const { content, ttl_seconds, max_views } = req.body;

    // Validate content
    if (typeof content !== "string" || content.trim().length === 0) {
      return res.status(400).json({
        error: "Content must be a non-empty string"
      });
    }

    // Validate TTL
    if (
      ttl_seconds !== undefined &&
      (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)
    ) {
      return res.status(400).json({
        error: "ttl_seconds must be an integer greater than or equal to 1"
      });
    }

    // Validate maximum views
    if (
      max_views !== undefined &&
      (!Number.isInteger(max_views) || max_views < 1)
    ) {
      return res.status(400).json({
        error: "max_views must be an integer greater than or equal to 1"
      });
    }

    // Generate a unique ID
    const id = randomUUID();

    // Calculate expiration time
    let expiresAt: Date | null = null;

    if (ttl_seconds !== undefined) {
      let currentTime = Date.now();

      if (process.env.TEST_MODE === "1") {
        const testTime = req.header("x-test-now-ms");

        if (testTime !== undefined && testTime.trim() !== "") {
          const parsedTime = Number(testTime);

          if (Number.isFinite(parsedTime)) {
            currentTime = parsedTime;
          }
        }
      }

      expiresAt = new Date(currentTime + ttl_seconds * 1000);
    }

    // Save paste in PostgreSQL
    await pool.query(
      `INSERT INTO pastes (id, content, expires_at, max_views)
       VALUES ($1, $2, $3, $4)`,
      [id, content, expiresAt, max_views ?? null]
    );

    // Generate shareable URL
    const url = `${req.protocol}://${req.get("host")}/p/${id}`;

    return res.status(201).json({
      id,
      url
    });

  } catch (error) {
    console.error("Paste creation failed:", error);

    return res.status(500).json({
      error: "Unable to create paste"
    });
  }
});


router.get("/pastes/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Determine the current time
    let currentTime = Date.now();

    if (process.env.TEST_MODE === "1") {
      const testTime = req.header("x-test-now-ms");

      if (testTime && Number.isFinite(Number(testTime))) {
        currentTime = Number(testTime);
      }
    }

    // Atomically check availability and increment views
    const result = await pool.query(
      `UPDATE pastes
       SET views = views + 1
       WHERE id = $1
         AND (expires_at IS NULL OR expires_at > $2)
         AND (max_views IS NULL OR views < max_views)
       RETURNING content, max_views, views, expires_at`,
      [id, new Date(currentTime)]
    );

    // Paste does not exist or is unavailable
    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Paste not found or unavailable"
      });
    }

    const paste = result.rows[0];

    const remainingViews =
      paste.max_views === null
        ? null
        : paste.max_views - paste.views;

    return res.status(200).json({
      content: paste.content,
      remaining_views: remainingViews,
      expires_at: paste.expires_at
    });

  } catch (error) {
    console.error("Paste retrieval failed:", error);

    return res.status(500).json({
      error: "Unable to retrieve paste"
    });
  }
});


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

    // Escape HTML characters to prevent script execution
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
          <meta name="viewport" content="width=device-width, initial-scale=1">
        </head>
        <body>
          <h1>Paste Content</h1>
          <pre>${content}</pre>
        </body>
      </html>
    `);

  } catch (error) {
    console.error("HTML paste retrieval failed:", error);
    return res.status(500).send("Unable to display paste");
  }
});

export default router;
