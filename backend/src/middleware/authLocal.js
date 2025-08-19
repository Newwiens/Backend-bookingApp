import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  const secretKey = process.env.AUTH_SECRET_KEY || "my-secret-key";
  const authHeader = req.headers.authorization;

  let token;

  // ✅ Probeer "Bearer <token>" format
  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }
  // ✅ Als geen "Bearer", gebruik wat er is
  else if (authHeader) {
    token = authHeader;
  }

  // ❌ Geen token gevonden
  if (!token) {
    return res.status(401).json({
      message: "Geen geldige token gevonden in de Authorization header.",
    });
  }

  // ✅ Verifieer de token
  jwt.verify(token, secretKey, (err, decoded) => {
    if (err) {
      return res.status(403).json({
        message: "Ongeldige of verlopen token.",
      });
    }
    console.log("✅ Token geverifieerd:", decoded); // 👈 voeg deze toe
    req.user = decoded; // Zet de user info in de request
    next(); // Ga door naar de volgende middleware/route
  });
};

export default authMiddleware;
