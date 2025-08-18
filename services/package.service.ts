import { Package } from "../db/models/package";

export default {
  async getAll() {
    try {
      const packages = await Package.findAll();

      return packages.map((pkg) => ({ id: pkg.id, name: pkg.name }));
    } catch (err: unknown) {
      console.error("Error getting all packages", err);
      throw new Error("Error getting all packages");
    }
  },
  async createPackage(packageName: string) {
    try {
      const sanitizedPackageName = packageName.trim().toLowerCase();
      const existingPackage = await Package.findOne({
        where: { name: sanitizedPackageName },
      });

      if (existingPackage) {
        /**
         * This could also be handled by throwing an error and
         * catching it in the controller.
         * For now, we'll return null to keep it simple.
         */
        return null;
      }

      const newPackage = await Package.create({ name: sanitizedPackageName });
      return newPackage;
    } catch (err: unknown) {
      console.error("Error creating package", err);
      throw new Error("Error creating package");
    }
  },
};
