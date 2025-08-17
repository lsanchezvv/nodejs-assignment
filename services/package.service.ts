import { sequelizeConnection } from "../db/config";
import { Package } from "../models/package";
import { Price } from "../models/price";

// type PackageWithPrices = Package & { price: }

export default {
  async getAll() {
    return await Package.findAll({
      include: [{ model: Price, as: "prices" }],
    });
  },
  async updatePackagePrice(pack: Package, newPriceCents: number, municipality?: string, effectiveDate?: Date) {
    try {
      const newPackagePrice = await sequelizeConnection.transaction(async (t) => {
        const packagePrice = await Price.create(
          {
            packageId: pack.id,
            priceCents: newPriceCents,
            municipality: municipality ?? null,
            effectiveDate: effectiveDate ?? new Date(),
          },
          { transaction: t }
        );

        return packagePrice.save({ transaction: t });
      });

      return newPackagePrice;
    } catch (err: unknown) {
      throw new Error("Error handling the transaction");
    }
  },
  async priceFor(municipality: string) {
    const foundPackage = await Price.findOne({
      where: { municipality },
    });

    if (!foundPackage) {
      return null;
    }

    return foundPackage.priceCents;
  },
};
