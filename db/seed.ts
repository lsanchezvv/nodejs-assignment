import { Package } from "./models/package";
import { Price } from "./models/price";

export const seedDb = async () => {
  await Package.destroy({ truncate: true });

  await Package.bulkCreate(
    [{ name: "basic" }, { name: "plus" }, { name: "premium" }],
    { validate: true }
  );

  const basic = (await Package.findOne({
    where: { name: "basic" },
  })) as Package;
  const plus = (await Package.findOne({ where: { name: "plus" } })) as Package;
  const premium = (await Package.findOne({
    where: { name: "premium" },
  })) as Package;
  /**
   * Assuming we want to support generic prices for a package.
   * We would have a price record with null municipality.
   * This is the default price for a package.
   */
  await Price.bulkCreate(
    [
      { priceCents: 5500, packageId: basic.id, municipality: null },
      { priceCents: 5000, packageId: basic.id, municipality: "Stockholm" },
      { priceCents: 10_000, packageId: basic.id, municipality: "Göteborg" },
    ],
    { validate: true }
  );

  await Price.bulkCreate(
    [
      { priceCents: 19_990, packageId: plus.id, municipality: null },
      { priceCents: 19_990, packageId: plus.id, municipality: "Stockholm" },
      { priceCents: 29_900, packageId: plus.id, municipality: "Göteborg" },
      { priceCents: 39_900, packageId: plus.id, municipality: "Lund" },
    ],
    { validate: true }
  );

  await Price.bulkCreate(
    [
      { priceCents: 55_000, packageId: premium.id, municipality: null },
      { priceCents: 55_000, packageId: premium.id, municipality: "Stockholm" },
      { priceCents: 66_600, packageId: premium.id, municipality: "Göteborg" },
      { priceCents: 77_700, packageId: premium.id, municipality: "Lund" },
      { priceCents: 88_800, packageId: premium.id, municipality: "Malmö" },
    ],
    { validate: true }
  );
};
