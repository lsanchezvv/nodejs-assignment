import { type Request, type Response } from "express";
import PriceService from "../../services/price.service";

export default {
  async getPriceHistory(request: Request, response: Response) {
    const { packageName, year, municipality } = request.query;
    const yearNumber = Number(year);
    const priceHistory = await PriceService.getPriceHistory(packageName as string, yearNumber, municipality as string);
    response.send({ priceHistory });
  },
};
