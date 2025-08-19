import { PrismaClient } from "@prisma/client";

const deleteHostById = async (hostId) => {
  const prisma = new PrismaClient();
  try {
    
    // Verwijder direct de host (cascade zorgt dat gekoppelde properties verdwijnen)
    const deletedHost = await prisma.host.delete({
      where: { id: hostId },
    });

    return deletedHost;
  } catch (error) {
    throw new Error(`Fout bij het verwijderen van host: ${error.message}`);
  }
};

export default deleteHostById;
