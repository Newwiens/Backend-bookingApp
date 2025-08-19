import { Router } from "express";
import authLocal from "../middleware/authLocal.js";
import getProperties from "../services/properties/getProperties.js";
import createProperty from "../services/properties/createProperty.js";
import getPropertyById from "../services/properties/getPropertyById.js";
import deletePropertyById from "../services/properties/deletePropertyById.js";
import updatePropertyById from "../services/properties/updatePropertyById.js";

//------------------Import-----------------------------

/*
let op!!!
- De volgorde van de path (route) is belangrijk en 
  niet de volgorde van de http-methode

  Algemene route ("/") vóór specifieke ("/etc")

  router.get("/", ...)      // eerst algemene route
  router.post("/:id", ...)   // daarna specifieke route

  !!---BELANGRIJK---!!
  - req.params --> iets wijzigen of invoeren via URL balk
  - req.body   --> iets wijzigen via de body. vb: 
  {
  "username": "jdoe",
  "email": "jdoe@example.com"
  }
*/

const router = Router();

// Alle properties uitlezen (GET)
router.get("/", async (req, res, next) => {
  try {
    const properties = await getProperties(req.query);
    res.status(200).json(properties);
  } catch (error) {
    next(error);
  }
});

// Nieuwe property aanmaken (POST)
router.post("/", authLocal, async (req, res, next) => {
  try {
    const {
      hostId,
      title,
      description,
      location,
      pricePerNight,
      bedroomCount,
      bathRoomCount,
      maxGuestCount,
      rating,
      amenities,
    } = req.body;

    // Check op verplichte velden (voorbeeld)
    if (!hostId || !title || !description || !location) {
      return res.status(400).json({
        message: "hostId, title, description en location zijn verplicht.",
      });
    }

    const newProperty = await createProperty(
      hostId,
      title,
      description,
      location,
      pricePerNight,
      bedroomCount,
      bathRoomCount,
      maxGuestCount,
      rating,
      amenities
    );
    res
      .status(201)
      .json({ message: "Property succesvol aangemaakt.", ...newProperty });
  } catch (error) {
    next(error);
  }
});

// Property op ID opvragen (GET)
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await getPropertyById(id);

    if (!property) {
      res.status(404).json({ message: `Property met id ${id} niet gevonden.` });
    } else {
      res
        .status(200)
        .json({ message: "Property succesvol opgevraagd.", ...property });
    }
  } catch (error) {
    next(error);
  }
});

// Property verwijderen (DELETE)
router.delete("/:id", authLocal, async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await deletePropertyById(id);

    if (property) {
      res
        .status(200)
        .json({ message: `Property met id ${id} is succesvol verwijderd.` });
    } else {
      res.status(404).json({ message: `Property met id ${id} niet gevonden.` });
    }
  } catch (error) {
    next(error);
  }
});

// Property bijwerken (PUT)
router.put("/:id", authLocal, async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedProperties = req.body;

    const property = await updatePropertyById(id, updatedProperties);

    res.status(200).json({
      message: `Property met id ${id} succesvol bijgewerkt.`,
      property,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res
        .status(404)
        .json({ message: `Property met id ${req.params.id} niet gevonden.` });
    }
    next(error);
  }
});

export default router;
