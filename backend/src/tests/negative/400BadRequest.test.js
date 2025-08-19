import { describe, it, expect, beforeAll } from "vitest";
import axios from "axios";

const BASE_URL = "http://localhost:3000";

let token, userId;

// Eerst de user-test zonder token/login
describe("Negatieve tests voor user-endpoint", () => {
  it("geeft 400 als user aanmaken zonder password", async () => {
    try {
      await axios.post(`${BASE_URL}/users`, {
        username: "negativeuser1",
        // password: "test", // weggelaten
        name: "Negatief",
        email: "negative1@example.com",
        phoneNumber: "0611111111",
        profilePicture: "",
      });
      throw new Error("Moest 400 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(400);
    }
  });
});

// Daarna alle andere negatieve tests waarvoor je een token nodig hebt
describe("Negatieve tests met token", () => {
  beforeAll(async () => {
    // Gebruiker aanmaken
    const username = `negatief_${Date.now()}`;
    const resUser = await axios.post(`${BASE_URL}/users`, {
      username,
      password: "test12345",
      name: "Negatief Test",
      email: `${username}@example.com`,
      phoneNumber: "0612345678",
      profilePicture: "",
    });
    userId = resUser.data.id;

    // Login
    const resLogin = await axios.post(`${BASE_URL}/login`, {
      username,
      password: "test12345",
    });
    token = resLogin.data.token;
  });

  it("geeft 400 als host aanmaken zonder email", async () => {
    try {
      await axios.post(
        `${BASE_URL}/hosts`,
        {
          username: "negativehost",
          password: "testhost",
          name: "Host Negatief",
          // email: "hostnegative@example.com", // weggelaten
          phoneNumber: "0622222222",
          profilePicture: "",
          aboutMe: "Ik test errors",
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      throw new Error("Moest 400 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(400);
    }
  });

  it("geeft 400 als property aanmaken zonder title", async () => {
    try {
      await axios.post(
        `${BASE_URL}/properties`,
        {
          // title: "Fout huis", // weggelaten
          description: "Geen titel",
          location: "Den Haag",
          pricePerNight: 99,
          bedroomCount: 1,
          bathRoomCount: 1,
          maxGuestCount: 2,
          rating: 4,
          hostId: userId,
          amenities: [],
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      throw new Error("Moest 400 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(400);
    }
  });

  it("geeft 400 als amenity aanmaken zonder naam", async () => {
    try {
      await axios.post(
        `${BASE_URL}/amenities`,
        {
          // name: "Gratis Wifi", // weggelaten
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      throw new Error("Moest 400 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(400);
    }
  });

  it("geeft 400 als booking aanmaken zonder propertyId", async () => {
    try {
      await axios.post(
        `${BASE_URL}/bookings`,
        {
          // propertyId: "123...", // weggelaten
          userId,
          checkinDate: "2025-08-01",
          checkoutDate: "2025-08-03",
          numberOfGuests: 2,
          totalPrice: 200,
          bookingStatus: "confirmed",
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      throw new Error("Moest 400 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(400);
    }
  });

  it("geeft 400 als review aanmaken zonder rating", async () => {
    try {
      await axios.post(
        `${BASE_URL}/reviews`,
        {
          propertyId: "i1234567-89f0-1234-5678-9abcdef01234",
          // rating: 5, // weggelaten
          comment: "Niet goed!",
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      throw new Error("Moest 400 geven maar deed het niet");
    } catch (err) {
      expect(err.response.status).toBe(400);
    }
  });
});
