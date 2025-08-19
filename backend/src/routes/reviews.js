import { Router } from "express";
import getReview from "../services/reviews/getReviews.js";
import getReviewById from "../services/reviews/getReviewById.js";
import authLocal from "../middleware/authLocal.js";
import createReview from "../services/reviews/createReviews.js";
import deleteReviewById from "../services/reviews/deleteReviewsById.js";
import updateReviewById from "../services/reviews/updateReviewsById.js";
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

// Alle reviews ophalen (GET)
router.get("/", async (req, res, next) => {
  try {
    const reviews = await getReview();
    res.status(200).json(reviews);
  } catch (error) {
    next(error);
  }
});

// Nieuwe review aanmaken (POST)
router.post("/", authLocal, async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { propertyId, rating, comment } = req.body;

    // Check op verplichte velden
    if (!propertyId || !rating || !comment) {
      return res.status(400).json({
        message: "propertyId, rating en comment zijn verplicht.",
      });
    }

    const review = await createReview({ userId, propertyId, rating, comment });

    if (review) {
      res.status(201).json({
        message: "Review succesvol aangemaakt.",
        ...review,
      });
    } else {
      // Dit zou eigenlijk zelden/ooit moeten gebeuren na de validatie hierboven
      res.status(500).json({
        message: "Er is iets misgegaan bij het aanmaken van de review.",
      });
    }
  } catch (error) {
    next(error);
  }
});

// Review op ID opvragen (GET)
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const review = await getReviewById(id);

    if (review) {
      res.status(200).json({
        message: "Review succesvol opgevraagd.",
        ...review,
      });
    } else {
      res.status(404).json({ message: `Review met id ${id} niet gevonden.` });
    }
  } catch (error) {
    next(error);
  }
});

// Review verwijderen (DELETE)
router.delete("/:id", authLocal, async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await deleteReviewById(id);

    if (deleted) {
      res.status(200).json({
        message: `Review met id ${id} is succesvol verwijderd.`,
        deleted,
      });
    } else {
      res.status(404).json({ message: `Review met id ${id} niet gevonden.` });
    }
  } catch (error) {
    next(error);
  }
});

// Review bijwerken (PUT)
router.put("/:id", authLocal, async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedReview = req.body;

    const review = await updateReviewById(id, updatedReview);

    res.status(200).json({
      message: `Review met id ${id} succesvol bijgewerkt.`,
      ...review,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res
        .status(404)
        .json({ message: `Review met id ${req.params.id} niet gevonden.` });
    }
    next(error);
  }
});

export default router;
