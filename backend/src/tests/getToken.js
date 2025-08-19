import { Router } from "express";
import authMiddleware from "../middleware/authLocal.js";

const router = Router();

// Beschermde route om te testen of token werkt
router.get("/debug-auth", authMiddleware, (req, res) => {
  res.status(200).json({
    message: "Je bent ingelogd",
    user: req.user, // ✅ Bevat de gedecodeerde JWT payload
  });
});

export default router;
