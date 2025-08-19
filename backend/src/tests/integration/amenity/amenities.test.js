import { describe, it, expect, beforeAll, afterAll } from "vitest";
import axios from "axios";

const BASE_URL = "http://localhost:3000";

let token, userId, propertyId, amenityId;

describe("Amenity CRUD - Happy Flow inclusief relatie met Property", () => {
  beforeAll(async () => {
    // Inloggen met bestaande gebruiker
    const resLogin = await axios.post(`${BASE_URL}/login`, {
      username: "asimpson",
      password: "password234",
    });
    token = resLogin.data.token;
    // Optioneel: userId ophalen via aparte call (indien nodig voor property hostId)
    const userRes = await axios.get(`${BASE_URL}/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    // Zoek userId op basis van username:
    const user = userRes.data.find((u) => u.username === "asimpson");
    userId = user?.id;
    if (!userId) throw new Error("User asimpson niet gevonden in /users");
  });

  it("maakt een nieuwe amenity aan (POST /amenities)", async () => {
    const res = await axios.post(
      `${BASE_URL}/amenities`,
      { name: "Fietsen" },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(res.status).toBe(201);
    expect(res.data).toHaveProperty("id");
    expect(res.data.name).toBe("Fietsen");
    amenityId = res.data.id;
  });

  it("haalt alle amenities op (GET /amenities)", async () => {
    const res = await axios.get(`${BASE_URL}/amenities`);
    console.log("GET /amenities", res.data);
    expect(res.status).toBe(200);
    const exists = res.data.some((a) => a.id === amenityId);
    expect(exists).toBe(true);
  });

  it("haalt 1 amenity op (GET /amenities/:id)", async () => {
    const res = await axios.get(`${BASE_URL}/amenities/${amenityId}`);
    expect(res.status).toBe(200);
    expect(res.data.id).toBe(amenityId);
    expect(res.data.name).toBe("Fietsen");
  });

  it("update een amenity (PUT /amenities/:id)", async () => {
    const res = await axios.put(
      `${BASE_URL}/amenities/${amenityId}`,
      { name: "Lopen" },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log("PUT /amenities/:id response", res.data);
    expect(res.status).toBe(200);
    expect(res.data.amenity.name).toBe("Lopen");
  });

  it("maakt een property met deze amenity (POST /properties)", async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/properties`,
        {
          hostId: "f1234567-89ab-cdef-0123-456789abcdef",
          title: "Testhotel",
          description: "Met spa & zwembad",
          location: "Zwolle",
          pricePerNight: 150,
          bedroomCount: 1,
          bathRoomCount: 1,
          maxGuestCount: 2,
          rating: 4,
          amenities: [amenityId],
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(res.status).toBe(201);
      expect(res.data).toHaveProperty("id");
      expect(res.data.amenities.some((a) => a.id === amenityId)).toBe(true);
      propertyId = res.data.id;
    } catch (error) {
      // Dit logt de backend response!
      console.log("POST /properties ERROR:", error.response?.data);

      throw error;
    }
  });

  it("verwijdert de amenity (DELETE /amenities/:id)", async () => {
    const res = await axios.delete(`${BASE_URL}/amenities/${amenityId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    expect(res.data.message).toMatch(/succes/i);
  });

  it("geeft 404 als amenity niet meer bestaat (GET /amenities/:id)", async () => {
    try {
      await axios.get(`${BASE_URL}/amenities/${amenityId}`);
    } catch (err) {
      expect(err.response.status).toBe(404);
      expect(err.response.data.message).toMatch(/niet gevonden/i);
    }
  });

  afterAll(async () => {
    // Cleanup: verwijder de aangemaakte property (user zelf blijft bestaan)
    if (propertyId) {
      await axios.delete(`${BASE_URL}/properties/${propertyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  });
});
