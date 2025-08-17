import { type Request, type Response } from "express";
import PackageService from "../../services/package.service";

export default {
  async getAll(_: Request, response: Response) {
    const packages = await PackageService.getAll();

    response.send({ packages });
  },
  async updatePackagePrice(request: Request, response: Response) {
    const { packageId, priceCents, municipality, effectiveDate } = request.body;
    const packagePrice = await PackageService.updatePackagePrice(packageId, priceCents, municipality, effectiveDate);
    response.send({ packagePrice });
  },
  async getPackagePriceByMunicipality(request: Request, response: Response) {
    const { packageId } = request.params;
    const packageIdNumber = Number(packageId);
    const municipality = request.query.municipality as string;
    const packagePrice = await PackageService.getPackagePriceByMunicipality(packageIdNumber, municipality);
    response.send({ packagePrice });
  },
};
