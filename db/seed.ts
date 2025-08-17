import { Package } from "./models/package";
import { Price } from "./models/price";

export const seedDb = async () => {
  await Package.destroy({ truncate: true });

  await Package.bulkCreate(
    [
      { name: "basic" },
      { name: "plus" },
      { name: "premium" },
    ],
    { validate: true }
  );

  const basic = (await Package.findOne({
    where: { name: "basic" },
  })) as Package;
  const plus = (await Package.findOne({ where: { name: "plus" } })) as Package;
  const premium = (await Package.findOne({
    where: { name: "premium" },
  })) as Package;

  await Price.bulkCreate(
    [
      { priceCents: 5000, packageId: basic.id, municipality: null, effectiveDate: new Date() },
      { priceCents: 10_000, packageId: basic.id, municipality: null, effectiveDate: new Date() },
    ],
    { validate: true }
  );

  await Price.bulkCreate(
    [
      { priceCents: 19_990, packageId: plus.id, municipality: null, effectiveDate: new Date() },
      { priceCents: 29_900, packageId: plus.id, municipality: null, effectiveDate: new Date() },
      { priceCents: 39_900, packageId: plus.id, municipality: null, effectiveDate: new Date() },
    ],
    { validate: true }
  );

  await Price.bulkCreate(
    [
      { priceCents: 55_000, packageId: premium.id, municipality: null, effectiveDate: new Date() },
      { priceCents: 66_600, packageId: premium.id, municipality: null, effectiveDate: new Date() },
      { priceCents: 77_700, packageId: premium.id, municipality: null, effectiveDate: new Date() },
      { priceCents: 88_800, packageId: premium.id, municipality: null, effectiveDate: new Date() },
    ],
    { validate: true }
  );
};
