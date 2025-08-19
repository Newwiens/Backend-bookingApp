import axios from "axios";
import { describe, it, expect, beforeAll } from "vitest";

const BASE_URL = "http://localhost:3000";

let token, userId, propertyId, reviewId;
const username = "rjames";
const password = "password345";
propertyId = "j2345678-90f1-2345-6789-abcdef012345";

describe("Review CRUD - Happy Flow met bestaande user en property", () => {
  beforeAll(async () => {
    // 1. Login met bestaande user
    const resLogin = await axios.post(`${BASE_URL}/login`, {
      username: "rjames",
      password: "password345",
    });
    token = resLogin.data.token;

    // 2. Haal alle users op en zoek de userId
    const userRes = await axios.get(`${BASE_URL}/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const user = userRes.data.find((u) => u.username === "rjames");
    userId = user?.id;
    if (!userId) throw new Error("User rjames niet gevonden in /users");
  });

  // 2. Maak een review aan
  it("maakt een review aan (POST /reviews)", async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/reviews`,
        {
          propertyId,
          rating: 5,
          comment: "Uitstekende locatie",
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("REVIEW RESPONSE:", res.data);

      expect(res.data).toHaveProperty("id");
      expect(res.data.userId).toBe(userId);
      expect(res.data.propertyId).toBe(propertyId);
      reviewId = res.data.id;
    } catch (err) {
      // Laat hier altijd de volledige response/error zien:
      console.log("REVIEW ERROR RESPONSE:", err.response?.data || err.message);
      throw err; // zodat de test faalt
    }
  });

  // 3. Haal review op
  it("haalt de review op (GET /reviews/:id)", async () => {
    const res = await axios.get(`${BASE_URL}/reviews/${reviewId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty("id");
    expect(res.data.userId).toBe(userId);
    expect(res.data.propertyId).toBe(propertyId);
  });

  // 4. Update review
  it("update de review (PUT /reviews/:id)", async () => {
    const res = await axios.put(
      `${BASE_URL}/reviews/${reviewId}`,
      {
        rating: 4,
        comment: "Prima maar iets gehorig",
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(res.status).toBe(200);
    expect(res.data.rating).toBe(4);
    expect(res.data.comment).toMatch(/gehorig/i);
  });

  // 5. Delete review
  it("verwijdert de review (DELETE /reviews/:id)", async () => {
    const res = await axios.delete(`${BASE_URL}/reviews/${reviewId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty("message");
  });

  // 6. Negatieve test: na verwijderen is 404
  it("geeft 404 als review niet meer bestaat (GET /reviews/:id)", async () => {
    try {
      await axios.get(`${BASE_URL}/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      expect(err.response.status).toBe(404);
      expect(err.response.data.message).toMatch(/gevonden/i);
    }
  });
});
