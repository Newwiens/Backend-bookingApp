import { describe, it, expect, beforeAll } from "vitest";
import axios from "axios";

const BASE_URL = "http://localhost:3000";

let token, userId;

beforeAll(async () => {
  // User aanmaken
  const username = `user404_${Date.now()}`;
  const resUser = await axios.post(`${BASE_URL}/users`, {
    username,
    password: "user404pw",
    name: "404 User",
    email: `${username}@example.com`,
    phoneNumber: "0612345678",
    profilePicture: "",
  });
  userId = resUser.data.id;
  // Login
  const resLogin = await axios.post(`${BASE_URL}/login`, {
    username,
    password: "user404pw",
  });
  token = resLogin.data.token;
});

describe("404 Not Found tests met inloggen", () => {
  it("user: krijgt 404 bij ophalen niet-bestaande user", async () => {
    try {
      await axios.get(`${BASE_URL}/users/non-existing-id`);
      throw new Error("Moest 404 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(404);
    }
  });

  it("host: krijgt 404 bij ophalen niet-bestaande host", async () => {
    try {
      await axios.get(`${BASE_URL}/hosts/non-existing-id`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      throw new Error("Moest 404 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(404);
    }
  });

  it("property: krijgt 404 bij ophalen niet-bestaande property", async () => {
    try {
      await axios.get(`${BASE_URL}/properties/non-existing-id`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      throw new Error("Moest 404 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(404);
    }
  });

  it("amenity: krijgt 404 bij ophalen niet-bestaande amenity", async () => {
    try {
      await axios.get(`${BASE_URL}/amenities/non-existing-id`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      throw new Error("Moest 404 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(404);
    }
  });

  it("booking: krijgt 404 bij ophalen niet-bestaande booking", async () => {
    try {
      await axios.get(`${BASE_URL}/bookings/non-existing-id`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      throw new Error("Moest 404 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(404);
    }
  });

  it("review: krijgt 404 bij ophalen niet-bestaande review", async () => {
    try {
      await axios.get(`${BASE_URL}/reviews/non-existing-id`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      throw new Error("Moest 404 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(404);
    }
  });
});
