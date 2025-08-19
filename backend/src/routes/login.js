import { Router } from "express";
import login from "../services/auth/login.js";

const router = Router();

// Inloggen (POST /login)
router.post("/", async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // ✅ Validatie: verplichte velden controleren
    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Gebruikersnaam én wachtwoord zijn verplicht." });
    }

    const token = await login(username, password);

    // ✅ Niet gelukt? Verkeerde combinatie
    if (!token) {
      return res
        .status(401)
        .json({ message: "Ongeldige gebruikersnaam of wachtwoord." });
    }

    // ✅ Gelukt! Stuur token terug
    res.status(200).json({ token });
  } catch (error) {
    next(error);
  }
});

export default router;
