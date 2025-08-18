import { type Request, type Response } from "express";
import PackageService from "../../services/package.service";

export default {
  async getAll(_: Request, response: Response) {
    try {
      const packages = await PackageService.getAll();
      response.status(200).send({ success: true, packages });
    } catch (error) {
      console.error("Failed to get all packages", error);
      response
        .status(500)
        .send({ success: false, error: "Failed to get all packages" });
    }
  },
  async createPackage(request: Request, response: Response) {
    const { name } = request.body;
    /**
     * Simple validation, should ideally go as a middleware and
     * using validation library.
     *
     */
    if (!name || typeof name !== "string" || name.trim() === "") {
      return response
        .status(400)
        .send({ error: "Name is required and must be a string" });
    }

    try {
      const newPackage = await PackageService.createPackage(name);
      if (newPackage === null) {
        return response
          .status(409)
          .send({ success: false, error: "Package already exists" });
      }

      response.status(201).send({ success: true, newPackage });
    } catch (error) {
      console.error("Failed to create package", error);
      response
        .status(500)
        .send({ success: false, error: "Failed to create package" });
    }
  },
};
