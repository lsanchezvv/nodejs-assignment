import { Op } from 'sequelize'
import { Package } from '../db/models/package'
import { Price } from '../db/models/price'

export default {
  async getPriceHistory(packageName: string, year: number, municipality?: string) {
    const pack = await Package.findOne({ where: { name: packageName } });

    if (!pack) {
      throw new Error('Package not found');
    }

    const whereClause: {
      packageId: number;
      effectiveDate: {
        [Op.between]: [Date, Date];
      };
      municipality?: string;
    } = {
      packageId: pack.id,
      effectiveDate: {
        [Op.between]: [
          new Date(year, 0, 1),
          new Date(year, 11, 31),
        ],
      },
    }
    if (municipality) {
      whereClause.municipality = municipality;
    } 

    const prices = await Price.findAll({
      where: whereClause,
      order: [['effectiveDate', 'ASC'], ['priceCents', 'ASC']]
    });

    const priceMap: Record<string, number[]> = {};
    for (const price of prices) {
      if (price.municipality) {
        priceMap[price.municipality] = [...(priceMap[price.municipality] || []), price.priceCents];
      }
    }
    return priceMap;
  },
}
