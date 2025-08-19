import { describe, it, expect } from "vitest";
import axios from "axios";

const BASE_URL = "http://localhost:3000";

let propertyId;
let hostId;
let token;
let amenityIds = [];
const timestamp = Date.now();
const username = `testProperty_${timestamp}`;
const email = `property${timestamp}@example.com`;

describe("Properties CRUD - Happy flow", () => {
  // 1. User aanmaken en login voor token
  it("maakt een nieuwe user aan en logt in", async () => {
    const resUser = await axios.post(`${BASE_URL}/users`, {
      username,
      password: "property1234",
      name: "Test Property",
      email,
      phoneNumber: "0612345678",
      profilePicture: "",
    });
    hostId = resUser.data.id;

    const resLogin = await axios.post(`${BASE_URL}/login`, {
      username,
      password: "property1234",
    });
    expect(resLogin.status).toBe(200);
    token = resLogin.data.token;
  });

  // 2. Amenities aanmaken, met token!
  it("maakt drie amenities aan", async () => {
    const amenityNames = ["Cruisetrip", "Photoshoot", "Breakfast"];
    for (const name of amenityNames) {
      const resAmenity = await axios.post(
        `${BASE_URL}/amenities`,
        { name },
        { headers: { Authorization: `Bearer ${token}` } } // <- voeg token toe!
      );
      amenityIds.push(resAmenity.data.id);
    }
    expect(amenityIds).toHaveLength(3);
  });

  // 3. Property aanmaken met geldige hostId & amenities
  it("maakt een nieuwe property aan (POST /properties)", async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/properties`,
        {
          hostId: "b5678901-23ef-0123-4567-89abcdef0123",
          title: "propertyTitle",
          description: "Ruim testhuis met tuin",
          location: "San Jose, California ",
          pricePerNight: 123,
          bedroomCount: 2,
          bathRoomCount: 1,
          maxGuestCount: 4,
          rating: 4.7,
          amenities: amenityIds, // array van id's!
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(res.status).toBe(201);
      expect(res.data).toHaveProperty("id");
      propertyId = res.data.id;
    } catch (err) {
      console.log("POST /properties ERROR:", err.response?.data);
      throw err;
    }
  });

  // 3. Haal alle properties op (GET /properties)
  it("haalt alle properties op (GET /properties)", async () => {
    const res = await axios.get(`${BASE_URL}/properties`);
    expect(Array.isArray(res.data)).toBe(true);
    // Check of onze property erbij zit
    const exists = res.data.some((p) => p.id === propertyId);
    expect(exists).toBe(true);
  });

  // 4. Haal property op id op (GET /properties/:id)
  it("haalt 1 property op (GET /properties/:id)", async () => {
    const res = await axios.get(`${BASE_URL}/properties/${propertyId}`);
    expect(res.status).toBe(200);
    expect(res.data.id).toBe(propertyId);
  });

  // 5. Update property (PUT /properties/:id)
  it("update alleen titel, beschrijving en prijs (PUT /properties/:id)", async () => {
    const res = await axios.put(
      `${BASE_URL}/properties/${propertyId}`,
      {
        title: "Modern aan het strand",
        description: "Op het boulevard den haag langs de strand lopen",
        pricePerNight: 250,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(res.status).toBe(200);
    expect(res.data.property.title).toBe("Modern aan het strand");
    expect(res.data.property.description).toBe(
      "Op het boulevard den haag langs de strand lopen"
    );
    expect(res.data.property.pricePerNight).toBe(250);
  });

  // 6. Delete property (DELETE /properties/:id)
  it("verwijdert de property (DELETE /properties/:id)", async () => {
    const res = await axios.delete(`${BASE_URL}/properties/${propertyId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    expect(res.data.message).toMatch(/succes|verwijderd/i);
  });

  // 7. Check dat property nu niet meer bestaat
  it("geeft 404 als property niet meer bestaat (GET /properties/:id)", async () => {
    try {
      await axios.get(`${BASE_URL}/properties/${propertyId}`);
    } catch (err) {
      expect(err.response.status).toBe(404);
      expect(err.response.data.message).toMatch(/niet gevonden/i);
    }
  });
});
