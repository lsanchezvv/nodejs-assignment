import express from "express";
import dotenv from "dotenv";

import apiRoutes from "./api/routes";
import { sequelizeConnection } from "./db/config";
import { seedDb } from "./db/seed";

dotenv.config();

const port = 3000;
export const app = express();

app.listen(port, () => {
  console.log(`Hemnet application running on port ${port}!`);
});

app.use(express.json());

/**
 * We should use a different strategy for initializing the database.
 * Sync option should only be used for development.
 * We should also not be seeding the database when initializing the application.
 * These operations should be part of a different script and also part of the build & deployment process.
 * Ignoring this for the scope of this task.
*/  
if (process.env.NODE_ENV !== "prod") {
  sequelizeConnection.sync({ force: true }).then(async () => {
    console.log("DB running");

    await seedDb();
  });
}

app.use("/api", apiRoutes); 
