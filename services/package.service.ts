import { Package } from "../db/models/package";
import { Price } from "../db/models/price";

// type PackageWithPrices = Package & { price: }

export default {
  // Should return latest price per package for each municipality
  // Should have support for pagination

  async getAll() {
    return await Package.findAll({
      include: [{ model: Price, as: "prices" }],
    });
  },
  async updatePackagePrice(
    packageId: number,
    newPriceCents: number,
    municipality?: string,
    effectiveDate?: Date
  ) {
    try {
      const packagePrice = await Price.create({
        packageId: packageId,
        priceCents: newPriceCents,
        municipality: municipality ?? null,
        effectiveDate: effectiveDate ?? new Date(),
      })

      return packagePrice;
    } catch (err: unknown) {
      console.log('Error updating package price', err);
      throw new Error("Error handling the transaction");
    }
  },
  async getPackagePriceByMunicipality(
    packageId: number,
    municipality?: string
  ) {
    const whereClause: {
      packageId: number;
      municipality?: string;
    } = {
      packageId: packageId,
    };

    if (municipality) {
      whereClause.municipality = municipality;
    }

    try {
      const foundPackage = await Price.findOne({
        where: whereClause,
        order: [["effectiveDate", "DESC"]], // get latest price
      });

      if (!foundPackage) {
        return null;
      }

      return foundPackage.priceCents;
    } catch (error) {
      console.log('Error getting package price by municipality', error);
      throw new Error("Error getting package price by municipality");
    }
  },
};
