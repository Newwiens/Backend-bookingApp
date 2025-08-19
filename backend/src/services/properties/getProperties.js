import { PrismaClient } from "@prisma/client";

const getProperties = async (query) => {
  const prisma = new PrismaClient();

  let { hostId, location, pricePerNight, amenities } = query;

  const where = {};

  // Maak trims en lowercase zodat je niet per ongeluk op spaties/newlines faalt
  // if (location) location = location.toLowerCase().trim();
  // if (amenities) amenities = amenities.toLowerCase().trim();

  // Filter op hostId als die is meegegeven!
  if (hostId) {
    where.hostId = hostId;
  }
  // Filter op exacte prijs (gebruik evt. lte/gte voor interval)
  if (pricePerNight) {
    const price = Number(pricePerNight);
    if (!isNaN(price)) {
      where.pricePerNight = price;
    }
  }

  let properties = await prisma.property.findMany({
    where,
    include: {
      host: {
        select: {
          id: true,
          name: true,
          profilePicture: true,
          aboutMe: true,
        },
      },
      amenities: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  //Dan filteren we locatie case-insensitive in JS
  if (location) {
    const search = location.toLowerCase().trim();
    properties = properties.filter((p) =>
      p.location.toLowerCase().includes(search)
    );
  }

  // FALLBACK: ALS GEEN RESULTAAT, PROBEER ZONDER PRIJS
  if (properties.length === 0 && location) {
    let fallbackProps = await prisma.property.findMany({
      include: {
        host: {
          select: { id: true, name: true, profilePicture: true, aboutMe: true },
        },
        amenities: { select: { id: true, name: true } },
      },
    });
    fallbackProps = fallbackProps.filter((p) =>
      p.location.toLowerCase().includes(location.toLowerCase().trim())
    );
    properties = fallbackProps;
  }

  //Dan filteren we amenities ook case-insensitive in JS
  if (amenities) {
    // Je kunt meerdere amenities comma-scheiden (optioneel)
    let amenityArr = amenities.split(",").map((a) => a.trim().toLowerCase());
    properties = properties.filter((p) =>
      amenityArr.every((a) =>
        p.amenities.map((am) => am.name.toLowerCase()).includes(a)
      )
    );
  }

  return properties;
};

export default getProperties;
