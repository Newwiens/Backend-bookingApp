import { Router } from "express";
import getUsers from "../services/users/getUsers.js";
import getUserById from "../services/users/getUserById.js";
import createUser from "../services/users/createUser.js";
import authLocal from "../middleware/authLocal.js";
import deleteUserById from "../services/users/deleteUserById.js";
import updateUserById from "../services/users/updateUserById.js";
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

const router = Router(); // Router aanmaken

// Alle users uitlezen GET
router.get("/", async (req, res, next) => {
  try {
    const users = await getUsers(req.query);
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
});

// Nieuwe gebruiker aanmaken POST
router.post("/", async (req, res, next) => {
  try {
    const { username, password, name, email, phoneNumber, profilePicture } =
      req.body;

    // Check op verplichte velden
    if (!username || !password || !name || !email || !phoneNumber) {
      return res.status(400).json({
        message:
          "Alle velden (username, password, name, email, phoneNumber) zijn verplicht.",
      });
    }

    const newUser = await createUser(
      username,
      password,
      name,
      email,
      phoneNumber,
      profilePicture
    );

    res.status(201).json({
      message: "Gebruiker succesvol aangemaakt.",
      ...newUser,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Gebruiker met deze gebruikersnaam of email bestaat al.",
      });
    }
    next(error);
  }
});

// Gebruiker op ID uitlezen GET
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await getUserById(id);

    if (!user) {
      res
        .status(404)
        .json({ message: `Gebruiker met id ${id} niet gevonden.` });
    } else {
      res.status(200).json({
        message: "Gebruiker succesvol opgevraagd.",
        ...user,
      });
    }
  } catch (error) {
    next(error);
  }
});

// Gebruiker verwijderen DELETE
router.delete("/:id", authLocal, async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await deleteUserById(id);

    if (user) {
      res.status(200).json({
        message: `Gebruiker met id ${id} is succesvol verwijderd.`,
        user,
      });
    } else {
      res.status(404).json({
        message: `Gebruiker met id ${id} niet gevonden.`,
      });
    }
  } catch (error) {
    next(error);
  }
});

// Gebruiker bijwerken PUT
router.put("/:id", authLocal, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { username, password, name, email, phoneNumber, profilePicture } =
      req.body;

    // // Check op verplichte velden
    // if (!username || !name || !email || !phoneNumber) {
    //   return res.status(400).json({
    //     message:
    //       "Alle velden (username, name, email, phoneNumber) zijn verplicht om te updaten.",
    //   });
    // }

    const user = await updateUserById(id, {
      username,
      password,
      name,
      email,
      phoneNumber,
      profilePicture,
    });

    if (user) {
      res.status(200).json({
        message: `Gebruiker met id ${id} is succesvol bijgewerkt.`,
        user,
      });
    } else {
      res.status(404).json({
        message: `Gebruiker met id ${id} niet gevonden.`,
      });
    }
  } catch (error) {
    next(error);
  }
});

export default router;
