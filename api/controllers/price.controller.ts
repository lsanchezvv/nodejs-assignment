import { type Request, type Response } from "express";
import PriceService from "../../services/price.service";

export default {
  async getPriceHistory(request: Request, response: Response) {
    try {
      const { packageId, year, municipality } = request.params;
      if (isNaN(Number(packageId)) || isNaN(Number(year))) {
        return response
          .status(400)
          .send({ success: false, error: "Invalid packageId or year" });
      }
      const priceHistory = await PriceService.getPriceHistory(
        Number(packageId),
        Number(year),
        municipality as string
      );
      if (priceHistory === null) {
        return response
          .status(404)
          .send({ success: false, error: "Package not found" });
      }
      response.status(200).send({ success: true, priceHistory });
    } catch (error) {
      console.error("Failed to get price history", error);
      response
        .status(500)
        .send({ success: false, error: "Failed to get price history" });
    }
  },
  /**
   * `updatePackagePrice` Naming here is debatable.
   * Even though we are creating a new price record
   * for history's sake, we are esentially updating the price.
   * Keeping update at controller level. The service layer is handling it as creation.
   * @param request
   * @param response
   * @returns
   */
  async updatePackagePrice(request: Request, response: Response) {
    try {
      const { packageId, priceCents, municipality } = request.body;
      const packagePrice = await PriceService.createPackagePrice(
        packageId,
        priceCents,
        municipality
      );
      if (packagePrice === null) {
        return response
          .status(404)
          .send({ success: false, error: "Package not found" });
      }
      response.status(201).send({ success: true, packagePrice });
    } catch (error) {
      console.error("Failed to update package price", error);
      response
        .status(500)
        .send({ success: false, error: "Failed to update package price" });
    }
  },
  async getPackagePrice(request: Request, response: Response) {
    try {
      const { packageId } = request.params;
      if (isNaN(Number(packageId))) {
        return response
          .status(400)
          .send({ success: false, error: "Invalid packageId" });
      }
      const packageIdNumber = Number(packageId);
      const municipality = request.query.municipality as string;
      const packagePrice = await PriceService.getPackagePrice(
        packageIdNumber,
        municipality
      );
      if (packagePrice === null) {
        return response
          .status(404)
          .send({ success: false, error: "Package not found" });
      }
      response.status(200).send({ success: true, packagePrice });
    } catch (error) {
      console.error("Failed to get package price by municipality", error);
      response.status(500).send({
        success: false,
        error: "Failed to get package price by municipality",
      });
    }
  },
};
