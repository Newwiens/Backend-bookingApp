import { PrismaClient } from "@prisma/client";

const updateUserById = async (id, userUpToDate) => {
  const prisma = new PrismaClient();
  try {
    const user = await prisma.user.update({
      where: { id },
      data: userUpToDate,
    });
    return user; // <-- Dit is nu het hele user object!
  } catch (error) {
    return null; // Als id niet bestaat, vang je de error op en return je null
  }
};

export default updateUserById;
