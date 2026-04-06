import "./config";
import express from "express";
import cors from "cors";
import routes from "./routes";
import { env } from "./config";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
    res.send("Finance Dashboard API running...");
});

app.use("/api", routes);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const message = err instanceof Error ? err.message : "Internal server error";
    return res.status(500).json({ message });
});

app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
});