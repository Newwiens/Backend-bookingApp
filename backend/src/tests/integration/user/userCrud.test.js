import { describe, it, expect } from "vitest";
import axios from "axios";

const BASE_URL = "http://localhost:3000";

// Globale variabelen voor deze test-suite
let userId;
let token;
const timestamp = Date.now();
const username = `testuser_${timestamp}`;
const email = `test${timestamp}@example.com`;

describe("User CRUD - Happy flow", () => {
  // 1. Maak een nieuwe user aan
  it("maakt een nieuwe user aan (POST /users)", async () => {
    const res = await axios.post(`${BASE_URL}/users`, {
      username,
      password: "test1234",
      name: "Test Gebruiker",
      email,
      phoneNumber: "0123456789",
      profilePicture: "",
    });
    // Check response
    expect(res.status).toBe(201); // 201 Created
    expect(res.data).toHaveProperty("id");
    userId = res.data.id;
  });

  // 2. Login met nieuwe user voor token
  it("logt in met de nieuwe user (POST /login)", async () => {
    const res = await axios.post(`${BASE_URL}/login`, {
      username,
      password: "test1234",
    });
    expect(res.status).toBe(200); // 200 OK
    expect(res.data.token).toBeDefined();
    token = res.data.token;
  });

  // 3. Haal alle users op
  it("haalt alle users op (GET /users)", async () => {
    const res = await axios.get(`${BASE_URL}/users`);
    expect(res.status).toBe(200); // 200 OK
    expect(Array.isArray(res.data)).toBe(true);
    // Check of onze user erbij zit
    const exists = res.data.some((u) => u.id === userId);
    expect(exists).toBe(true);
  });

  // 4. Haal user op id op
  it("haalt 1 user op (GET /users/:id)", async () => {
    const res = await axios.get(`${BASE_URL}/users/${userId}`);
    expect(res.status).toBe(200); // 200 OK
    expect(res.data.id).toBe(userId);
    expect(res.data.username).toBe(username);
  });

  // 5. Update user
  it("update een user (PUT /users/:id)", async () => {
    const res = await axios.put(
      `${BASE_URL}/users/${userId}`,
      {
        username,
        password: "test1234",
        name: "Aangepaste Naam",
        email: `aangepast${timestamp}@example.com`,
        phoneNumber: "0987654321",
        profilePicture: "nieuw.png",
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(res.status).toBe(200); // 200 OK
    expect(res.data.user.name).toBe("Aangepaste Naam");
    expect(res.data.user.email).toBe(`aangepast${timestamp}@example.com`);
  });

  // 6. Verwijder user
  it("verwijdert de user (DELETE /users/:id)", async () => {
    const res = await axios.delete(`${BASE_URL}/users/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200); // 200 OK
    expect(res.data.message).toMatch(/succes/);
  });

  // 7. Check dat user nu niet meer bestaat
  it("geeft 404 als user niet meer bestaat (GET /users/:id)", async () => {
    try {
      await axios.get(`${BASE_URL}/users/${userId}`);
    } catch (err) {
      expect(err.response.status).toBe(404);
      expect(err.response.data.message).toMatch(/niet gevonden/i);
    }
  });
});
