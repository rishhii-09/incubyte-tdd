import express from "express";
import cors, { type CorsOptions } from "cors";
import { authRouter } from "./routes/auth.routes";
import { bookingRouter } from "./routes/booking.routes";
import { eventRouter } from "./routes/event.routes";
import { errorHandler } from "./middleware/error-handler";

const app = express();
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.CORS_ORIGIN ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
];
const vercelOriginPattern = /^https:\/\/incubyte.*\.vercel\.app$/;
const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    callback(
      null,
      !origin ||
        allowedOrigins.includes(origin) ||
        vercelOriginPattern.test(origin)
    );
  },
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/bookings", bookingRouter);
app.use(errorHandler);

export default app;
