/**
 * This sets the NODE_ENV to test, which is used to determine the database path.
 */
process.env.NODE_ENV = "test";

import { sequelizeConnection } from "../../db/config";
import { Package } from "../../db/models/package";
import { Price } from "../../db/models/price";
import PriceService from "../../services/price.service";

describe("PriceService", () => {
  // Set the db object to a variable which can be accessed throughout the whole test file
  const db = sequelizeConnection;

  // Before any tests run, clear the DB and run migrations with Sequelize sync()
  beforeEach(async () => {
    /**
     * How the project is setup, this should not be done in a real project.
     * Ideally we would use a dockerized database for testing, not a production database.
     */
    await db.sync({ force: true });
  });

  afterAll(async () => {
    await db.close();
  });

  describe("getPriceHistory", () => {
    it("Returns the pricing history for the provided year and package", async () => {
      const year = 2020;
      const basic = await Package.create({ name: "basic" });

      const date = new Date();

      // These should NOT be included
      date.setFullYear(2019);
      await Promise.all([
        Price.create({
          packageId: basic.id,
          priceCents: 20_00,
          municipality: "Göteborg",
          createdAt: date,
        }),
        Price.create({
          packageId: basic.id,
          priceCents: 30_00,
          municipality: "Stockholm",
          createdAt: date,
        }),
      ]);

      date.setFullYear(2020);
      await Promise.all([
        Price.create({
          packageId: basic.id,
          priceCents: 30_00,
          municipality: "Göteborg",
          createdAt: date,
        }),
        Price.create({
          packageId: basic.id,
          priceCents: 40_00,
          municipality: "Stockholm",
          createdAt: date,
        }),
        Price.create({
          packageId: basic.id,
          priceCents: 100_00,
          municipality: "Stockholm",
          createdAt: date,
        }),
      ]);

      expect(await PriceService.getPriceHistory(basic.id, year)).toEqual({
        Göteborg: [{ priceCents: 30_00, priceDate: date }],
        Stockholm: [
          { priceCents: 40_00, priceDate: date },
          { priceCents: 100_00, priceDate: date },
        ],
      });
    });

    it("Supports filtering on municipality", async () => {
      const year = 2020;
      const basic = await Package.create({ name: "basic" });

      const date = new Date();

      date.setFullYear(2020);
      await Promise.all([
        Price.create({
          packageId: basic.id,
          priceCents: 20_00,
          municipality: "Göteborg",
          createdAt: date,
        }),
        Price.create({
          packageId: basic.id,
          priceCents: 30_00,
          municipality: "Stockholm",
          createdAt: date,
        }),
        Price.create({
          packageId: basic.id,
          priceCents: 100_00,
          municipality: "Stockholm",
          createdAt: date,
        }),
      ]);

      expect(
        await PriceService.getPriceHistory(basic.id, year, "Göteborg")
      ).toEqual({
        Göteborg: [{ priceCents: 20_00, priceDate: date }],
      });
    });

    it("Supports returning generic pricing (when municipality is null)", async () => {
      const year = 2020;
      const basic = await Package.create({ name: "basic" });

      const date = new Date();

      date.setFullYear(2020);
      await Promise.all([
        Price.create({
          packageId: basic.id,
          priceCents: 20_00,
          municipality: null,
          createdAt: date,
        }),
        Price.create({
          packageId: basic.id,
          priceCents: 30_00,
          municipality: "Stockholm",
          createdAt: date,
        }),
        Price.create({
          packageId: basic.id,
          priceCents: 100_00,
          municipality: "Stockholm",
          createdAt: date,
        }),
      ]);

      expect(
        await PriceService.getPriceHistory(basic.id, year)
      ).toEqual({
        generic: [{ priceCents: 20_00, priceDate: date }],
        Stockholm: [
          { priceCents: 30_00, priceDate: date },
          { priceCents: 100_00, priceDate: date },
        ],
      });
    });

    it("Returns null if package does not exists", async () => {
      const nonExistingPackageId = 999999;
      const year = 2020;
      const basic = await Package.create({ name: "basic" });

      const date = new Date();

      date.setFullYear(2020);
      await Promise.all([
        Price.create({
          packageId: basic.id,
          priceCents: 20_00,
          municipality: "Göteborg",
          createdAt: date,
        }),
        Price.create({
          packageId: basic.id,
          priceCents: 30_00,
          municipality: "Stockholm",
          createdAt: date,
        }),
        Price.create({
          packageId: basic.id,
          priceCents: 100_00,
          municipality: "Stockholm",
          createdAt: date,
        }),
      ]);

      expect(
        await PriceService.getPriceHistory(
          nonExistingPackageId,
          year,
          "Göteborg"
        )
      ).toBeNull();
    });
  });

  describe("createPackagePrice", () => {
    it("Updates the current price of the provided package", async () => {
      const pack = await Package.create({ name: "Dunderhonung" });

      const newPackagePrice = await PriceService.createPackagePrice(
        pack.id,
        200_00
      );

      expect(newPackagePrice?.priceCents).toBe(200_00);
    });

    it("Stores the old price of the provided package in its price history", async () => {
      const pack = await Package.create({ name: "Dunderhonung" });

      await PriceService.createPackagePrice(pack.id, 200_00);

      const priceHistory = await Price.findAll({
        where: { packageId: pack.id },
      });

      expect(priceHistory.length).toBe(1);
      expect(priceHistory[0].priceCents).toBe(200_00);
    });

    it("Supports adding a price for a specific municipality", async () => {
      const pack = await Package.create({ name: "Dunderhonung" });
      const basic = await Package.create({ name: "basic" });

      await PriceService.createPackagePrice(pack.id, 200_00, "Göteborg");
      await PriceService.createPackagePrice(basic.id, 300_00, "Göteborg");

      const actual = await PriceService.getPackagePrice(pack.id, "Göteborg");

      expect(actual).toBe(200_00);
    });

    it("Returns null if package does not exists", async () => {
      const nonExistingPackageId = 999999;
      const pack = await Package.create({ name: "Dunderhonung" });
      const basic = await Package.create({ name: "basic" });

      await PriceService.createPackagePrice(pack.id, 200_00, "Göteborg");
      await PriceService.createPackagePrice(basic.id, 300_00, "Göteborg");

      const actual = await PriceService.getPackagePrice(
        nonExistingPackageId,
        "Göteborg"
      );

      expect(actual).toBeNull();
    });

    it("Prevents inserting duplicate price for packageId and municipality", async () => {
      const pack = await Package.create({ name: "Dunderhonung" });
      const basic = await Package.create({ name: "basic" });

      await PriceService.createPackagePrice(pack.id, 200_00, "Göteborg");
      await PriceService.createPackagePrice(basic.id, 300_00, "Göteborg");
      await PriceService.createPackagePrice(pack.id, 200_00, "Göteborg");

      const actual = await Price.findAll({
        where: {
          packageId: pack.id,
          municipality: "Göteborg",
        },
      });

      expect(actual.length).toBe(1);
    });
  });
});
