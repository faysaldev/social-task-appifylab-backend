import express, { Request, Response } from "express";
import routes from "./routes/index";
import compression from "compression";
import cors from "cors";

const app = express();

// Parse JSON bodies
app.use(express.json());

// Serve static files
app.use(express.static("./public"));

// CORS
app.use(
  cors({
    origin: "*",
    credentials: true,
    optionsSuccessStatus: 200,
  })
);

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Compress responses
app.use(compression());

// Health check
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "Social Media API is running",
    version: "1.0.0",
    documentation: "/api/v1",
  });
});

// API routes
app.use("/api/v1", routes);

export default app;
