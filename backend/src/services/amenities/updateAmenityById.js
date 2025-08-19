import { PrismaClient } from "@prisma/client";

const updateAmenityById = async (id, updatedAmenity) => {
  const prisma = new PrismaClient();
  try {
    const amenity = await prisma.amenity.update({
      where: { id },
      data: updatedAmenity,
    });
    return amenity;
  } catch (error) {
    return null;
  }
};

export default updateAmenityById;
