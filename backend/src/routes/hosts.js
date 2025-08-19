//------------------Import-----------------------------

import { Router } from "express";
import getHosts from "../services/host/getHost.js";
import createHost from "../services/host/createHost.js";
import authLocal from "../middleware/authLocal.js";
import getHostById from "../services/host/getHostById.js";
import deleteHostById from "../services/host/deleteHostById.js";
import updateHostById from "../services/host/updateHostById.js";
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

// Router aanmaken
const router = Router();

// Alle hosts ophalen
router.get("/", async (req, res, next) => {
  try {
    const hosts = await getHosts(req.query);
    res.status(200).json(hosts);
  } catch (error) {
    next(error);
  }
});

// Nieuwe host aanmaken
router.post("/", authLocal, async (req, res, next) => {
  try {
    const {
      username,
      password,
      name,
      email,
      phoneNumber,
      profilePicture,
      aboutMe,
    } = req.body;

    // Validatie: verplichtte velden
    if (
      !username ||
      !password ||
      !name ||
      !email ||
      !phoneNumber ||
      !profilePicture ||
      !aboutMe
    ) {
      return res.status(400).json({
        message:
          "Ontbrekende verplichte gegevens voor het aanmaken van een host.",
      });
    }

    const newHost = await createHost(
      username,
      password,
      name,
      email,
      phoneNumber,
      profilePicture,
      aboutMe
    );

    res.status(201).json({
      message: "Nieuwe host succesvol aangemaakt.",
      ...newHost,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Host met deze gebruikersnaam of email bestaat al.",
      });
    }
    next(error);
  }
});

// Host op ID ophalen
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const host = await getHostById(id);

    if (!host) {
      return res
        .status(404)
        .json({ message: `Host met id ${id} niet gevonden.` });
    }
    res.status(200).json({
      message: "Host succesvol opgehaald.",
      ...host,
    });
  } catch (error) {
    next(error);
  }
});

// Host op ID verwijderen
router.delete("/:id", authLocal, async (req, res, next) => {
  try {
    const { id } = req.params;
    const host = await deleteHostById(id);

    if (!host) {
      return res.status(404).json({
        message: `Host met id ${id} niet gevonden.`,
      });
    }
    res.status(200).json({
      message: `Host met id ${id} succesvol verwijderd.`,
      host,
    });
  } catch (error) {
    console.error("FOUT bij DELETE host:", error);
    next(error);
  }
});

// Host updaten
router.put("/:id", authLocal, async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedHost = req.body;

    // Validatie: minimaal één veld moet aanwezig zijn om te updaten
    if (!updatedHost || Object.keys(updatedHost).length === 0) {
      return res.status(400).json({
        message: "Geen gegevens aangeleverd voor update.",
      });
    }

    const host = await updateHostById(id, updatedHost);

    res.status(200).json({
      message: `Host met id ${id} succesvol bijgewerkt.`,
      ...host,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res
        .status(404)
        .json({ message: `Host met id ${req.params.id} niet gevonden.` });
    }
    next(error);
  }
});

export default router;
