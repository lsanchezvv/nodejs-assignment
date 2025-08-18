import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

const getDatabasePath = () => {
  /**
   * Prevents the database from being deleted when running tests.
   */
  if (process.env.NODE_ENV === "test") {
    return "../../db/test.sqlite.db";
  }
  return "./db/sqlite.db";
};

const sequelizeConnection = new Sequelize({
  dialect: "sqlite",
  storage: getDatabasePath(),
  logging: process.env.NODE_ENV !== "prod" ? console.log : false,
});

export { sequelizeConnection };
