import express from "express";
import { authRouter } from "./routes/auth.routes";
import { bookingRouter } from "./routes/booking.routes";
import { eventRouter } from "./routes/event.routes";
import { errorHandler } from "./middleware/error-handler";

const app = express();

app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/bookings", bookingRouter);
app.use(errorHandler);

export default app;
