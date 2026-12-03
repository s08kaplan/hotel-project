import "dotenv/config";
import express, { type Request, type Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { dbConnection } from "./configs/dbConnection.js";
import { queryHandler } from "./middlewares/queryHandler.js";
import { authentication } from "./middlewares/authentication.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import routes from "./routes/index.js";
import { syncDatabase } from "./helpers/sync.js";

const app = express();
const PORT = Number(process.env.PORT) || 8000;
const HOST = process.env.HOST || "127.0.0.1";

async function runSyncDatabase(): Promise<void> {
  const shouldSync =
    process.env.SYNC_DB === "true" || process.argv.includes("--sync");

  if (!shouldSync) {
    return;
  }

  await syncDatabase();
  console.log("- Database synced with mock data.");
}

await dbConnection();
await runSyncDatabase();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN
      ? process.env.CLIENT_ORIGIN.split(",")
      : true,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("./uploads"));

app.use(queryHandler);
app.use(authentication);

app.use("/api/v1", routes);

app.all("/api/v1", (req: Request, res: Response) => {
  res.status(200).send({
    error: false,
    message: "Welcome to HOTEL API",
    user: req.user,
  });
});

app.all("/api/v1/{*splat}", (req: Request, res: Response) => {
  res.status(404).send({
    error: true,
    message: "There is no valid route",
    user: req.user,
  });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`http://${HOST}:${PORT}`);
});