import { Router } from "express";
import authLocal from "../middleware/authLocal.js";
import getAmenities from "../services/amenities/getAmenities.js";
import createAmenities from "../services/amenities/createAmenity.js";
import getAmenityById from "../services/amenities/getAmenityById.js";
import deleteAmenityById from "../services/amenities/deleteAmenityById.js";
import updateAmenityById from "../services/amenities/updateAmenityById.js";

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

// Alle amenities ophalen
router.get("/", async (req, res, next) => {
  try {
    const amenities = await getAmenities();
    res.status(200).json(amenities);
  } catch (error) {
    next(error);
  }
});

// Nieuw amenity aanmaken
router.post("/", authLocal, async (req, res, next) => {
  try {
    const { name } = req.body;

    // Validatie
    if (!name) {
      return res.status(400).json({
        message: "Naam van de amenity ontbreekt.",
      });
    }

    const newAmenity = await createAmenities(name);
    res.status(201).json({
      message: "Amenity succesvol aangemaakt.",
      ...newAmenity,
    });
  } catch (error) {
    next(error);
  }
});

// Amenity op Id ophalen
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const amenity = await getAmenityById(id);

    if (!amenity) {
      return res.status(404).json({
        message: `Amenity met id ${id} niet gevonden.`,
      });
    }
    res.status(200).json({
      message: "Amenity succesvol opgehaald.",
      ...amenity,
    });
  } catch (error) {
    next(error);
  }
});

// Amenity verwijderen
router.delete("/:id", authLocal, async (req, res, next) => {
  try {
    const { id } = req.params;
    const amenity = await deleteAmenityById(id);

    if (!amenity) {
      return res.status(404).json({
        message: `Amenity met id ${id} niet gevonden.`,
      });
    }
    res.status(200).json({
      message: `Amenity met id ${id} succesvol verwijderd.`,
    });
  } catch (error) {
    next(error);
  }
});

// Amenity updaten
router.put("/:id", authLocal, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    // Validatie
    if (!name) {
      return res.status(400).json({
        message: "Naam van de amenity ontbreekt.",
      });
    }

    const amenity = await updateAmenityById(id, { name });

    if (!amenity) {
      return res.status(404).json({
        message: `Amenity met id ${id} niet gevonden.`,
      });
    }
    res.status(200).json({
      message: `Amenity met id ${id} succesvol bijgewerkt.`,
      amenity,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
