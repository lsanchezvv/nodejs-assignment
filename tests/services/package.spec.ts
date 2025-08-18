process.env.NODE_ENV = "test";

import { sequelizeConnection } from "../../db/config";
import PackageService from "../../services/package.service";

describe("PackageService", () => {
  // Set the db object to a variable which can be accessed throughout the whole test file
  const db = sequelizeConnection;
  const packageService = PackageService;

  // Before any tests run, clear the DB and run migrations with Sequelize sync()
  beforeEach(async () => {
    await db.sync({ force: true });
  });

  afterAll(async () => {
    await db.close();
  });

  describe("createPackage", () => {
    it("Creates a new package", async () => {
      const newPackage = await packageService.createPackage("basic");

      expect(newPackage).toBeDefined();
      expect(newPackage?.name).toBe("basic");
    });
  });
});
