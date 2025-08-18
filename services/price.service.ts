import { Op } from "sequelize";
import { Package } from "../db/models/package";
import { Price } from "../db/models/price";

type PriceWhereClause = {
  packageId: number;
  createdAt?: Record<string, unknown>;
  municipality?: string | { [Op.like]: string } | null;
};

type PriceHistoryResult = Record<
  string,
  { priceCents: number; priceDate: Date }[]
>;

export default {
  /**
   * Get the price history for a given package and municipality.
   * Includes any prices that are effective in the future.
   * @param PackageId
   * @param fromDate - The date to start the price history from.
   * @param municipality
   * @returns
   */
  async getPriceHistory(
    packageId: number,
    year: number,
    municipality?: string
  ): Promise<PriceHistoryResult | null> {
    const pack = await Package.findOne({
      where: { id: packageId },
    });

    if (!pack) {
      return null;
    }

    const whereClause: PriceWhereClause = {
      packageId: pack.id,
      createdAt: {
        [Op.gte]: new Date(year, 0, 1),
      },
    };

    if (municipality) {
      whereClause.municipality = municipality
      ? { [Op.like]: municipality.toLowerCase() }
      : null;
    }
    const prices = await Price.findAll({
      where: whereClause,
      order: [["createdAt", "DESC"]],
    });
    const priceHistory: PriceHistoryResult = {};
    for (const price of prices) {
      if (price.municipality !== null) {
        priceHistory[price.municipality] = [
          ...(priceHistory[price.municipality] || []),
          /**
           * When dealing with price history, it's important to include the price date.
           * The id would also be useful, skipping for now.
           */
          { priceCents: price.priceCents, priceDate: price.createdAt },
        ];
      } else {
        priceHistory["generic"] = [
          ...(priceHistory["generic"] || []),
          { priceCents: price.priceCents, priceDate: price.createdAt },
        ];
      }
    }
    return priceHistory;
  },
  async createPackagePrice(
    packageId: number,
    newPriceCents: number,
    municipality?: string
  ) {
    try {
      const existingPackage = await Package.findByPk(packageId);
      if (!existingPackage) {
        return null;
      }

      // Check if the latest price matches the new price for the given municipality
      const latestPrice = await Price.findOne({
        where: {
          packageId: packageId,
          municipality: municipality ?? null,
        },
        order: [["createdAt", "DESC"]],
      });

      // If the latest price is the same, return it instead of creating a duplicate
      if (latestPrice && latestPrice.priceCents === newPriceCents) {
        return latestPrice;
      }

      const packagePrice = await Price.create({
        packageId: packageId,
        priceCents: newPriceCents,
        municipality: municipality ?? null,
      });

      return packagePrice;
    } catch (err: unknown) {
      console.error("Error updating package price", err);
      throw new Error("Error handling the transaction");
    }
  },
  /**
   * Get the latest price for a given package and municipality.
   * @param packageId
   * @param municipality
   * @returns
   */
  async getPackagePrice(packageId: number, municipality?: string) {
    /**
     * By allowing municipality to be null,
     * it means that we can have generic prices for a package.
     * We are going with this option for now.
     */

    // sql.fn("lower", Sequelize.col("municipality"));
    const whereClause: PriceWhereClause = {
      packageId: packageId,
      municipality: municipality
        ? { [Op.like]: municipality.toLowerCase() }
        : null,
      createdAt: {
        [Op.lte]: new Date(),
      },
    };

    try {
      const foundPackage = await Price.findOne({
        where: whereClause,
        order: [["createdAt", "DESC"]], // get latest price
      });
      console.log("foundPackage", foundPackage);
      if (!foundPackage) {
        return null;
      }

      return foundPackage.priceCents;
    } catch (error) {
      console.log("Error getting package price by municipality", error);
      throw new Error("Error getting package price by municipality");
    }
  },
};
