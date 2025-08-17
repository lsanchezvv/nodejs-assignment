import { sequelizeConnection } from "../../db/config";
import { Package } from "../../db/models/package";
import { Price } from "../../db/models/price";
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

  describe("updatePackagePrice", () => {
    it("Updates the current price of the provided package", async () => {
      const pack = await Package.create({ name: "Dunderhonung" });

      const newPackagePrice = await packageService.updatePackagePrice(
        pack.id,
        200_00
      );

      expect(newPackagePrice.priceCents).toBe(200_00);
    });

    it("Stores the old price of the provided package in its price history", async () => {
      const pack = await Package.create({ name: "Dunderhonung" });

      await packageService.updatePackagePrice(pack.id, 200_00);

      const priceHistory = await Price.findAll({
        where: { packageId: pack.id },
      });

      expect(priceHistory.length).toBe(1);
      expect(priceHistory[0].priceCents).toBe(200_00);
    });
    
    it("Supports adding a price for a specific municipality", async () => {
      const pack = await Package.create({ name: "Dunderhonung" });
      const basic = await Package.create({ name: "basic" });

      await packageService.updatePackagePrice(pack.id, 200_00, "Göteborg");
      await packageService.updatePackagePrice(basic.id, 300_00, "Göteborg");

      const actual = await packageService.getPackagePriceByMunicipality(
        pack.id,
        "Göteborg"
      );

      expect(actual).toBe(200_00);
    });

    it("Should return null if no price is found", async () => {
      const pack = await Package.create({ name: "Dunderhonung" });
      const basic = await Package.create({ name: "basic" });

      await packageService.updatePackagePrice(pack.id, 200_00, "Göteborg");
      await packageService.updatePackagePrice(basic.id, 300_00, "Göteborg");

      const actual = await packageService.getPackagePriceByMunicipality(
        pack.id,
        "Stockholm"
      );

      expect(actual).toBeNull();
    });
  });
});
