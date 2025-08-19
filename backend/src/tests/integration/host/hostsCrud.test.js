import axios from "axios";
import { describe, it, expect, beforeAll } from "vitest";

const BASE_URL = "http://localhost:3000";

let token, userId, hostId, propertyId, amenityId;

const timestamp = Date.now();
const username = `testhost_${timestamp}`;
const email = `testhost${timestamp}@example.com`;

describe("Host CRUD - Happy Flow inclusief relatie met User", () => {
  // 1. Maak een nieuwe gebruiker aan en log in
  beforeAll(async () => {
    // User aanmaken
    const resUser = await axios.post(`${BASE_URL}/users`, {
      username,
      password: "host123",
      name: "Host Gebruiker",
      email,
      phoneNumber: "0687654321",
      profilePicture: "https://www.example.com/profiel.jpg",
    });
    userId = resUser.data.id;

    // Login
    const resLogin = await axios.post(`${BASE_URL}/login`, {
      username,
      password: "host123",
    });
    token = resLogin.data.token;
  });

  // 2. Host aanmaken met alle verplichte velden
  it("maakt een nieuwe host aan (POST /hosts)", async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/hosts`,
        {
          username: `hostaccount_${timestamp}`,
          password: "hostprofile123",
          name: "Mijn Hostprofiel (null?DELET)",
          email: `hostprofiel${timestamp}@example.com`,
          phoneNumber: "0611111111",
          profilePicture: "https://www.example.com/host.jpg",
          aboutMe: "Gastvrije host met ervaring",
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(res.status).toBe(201);
      expect(res.data).toHaveProperty("id");
      hostId = res.data.id;
    } catch (error) {
      console.log("POST /hosts error response:", error.response?.data); // <-- Voeg deze toe!
      throw error;
    }

    // Amenity aanmaken
    const resAmenity = await axios.post(
      `${BASE_URL}/amenities`,
      { name: "Poolen" },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    amenityId = resAmenity.data.id;
  });

  // 3. Haal alle hosts op
  it("haalt alle hosts op (GET /hosts)", async () => {
    const res = await axios.get(`${BASE_URL}/hosts`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.data)).toBe(true);
    expect(res.data.some((h) => h.id === hostId)).toBe(true);
  });

  // 4. Haal één host op
  it("haalt één host op (GET /hosts/:id)", async () => {
    const res = await axios.get(`${BASE_URL}/hosts/${hostId}`);
    expect(res.status).toBe(200);
    expect(res.data.id).toBe(hostId);
  });

  // 5. Update host
  it("update de host (PUT /hosts/:id)", async () => {
    const res = await axios.put(
      `${BASE_URL}/hosts/${hostId}`,
      { aboutMe: "Geupdate omschrijving" },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(res.status).toBe(200);
    expect(res.data.aboutMe).toBe("Geupdate omschrijving");
  });

  // 6. Maak een property aan met deze host
  it("maakt een property aan met deze host", async () => {
    const res = await axios.post(
      `${BASE_URL}/properties`,
      {
        hostId,
        title: "Hosthotel (nul?Delete)",
        description: "Property met host-koppeling",
        location: "Amsterdam",
        pricePerNight: 99,
        bedroomCount: 2,
        bathRoomCount: 1,
        maxGuestCount: 4,
        rating: 4.8,
        amenities: [amenityId], // of amenityId als je wilt
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(res.status).toBe(201);
    expect(res.data.hostId).toBe(hostId);
    propertyId = res.data.id;
  });

  // // 7. Verwijder eerst alle properties van de host, daarna de host zelf
  // it("verwijdert eerst alle properties van de host en daarna de host zelf (DELETE /hosts/:id)", async () => {
  //   // a. Haal alle properties van deze host op
  //   const resProperties = await axios.get(
  //     `${BASE_URL}/properties?hostId=${hostId}`,
  //     {
  //       headers: { Authorization: `Bearer ${token}` },
  //     }
  //   );
  //   const properties = resProperties.data.properties ?? [];

  //   for (const prop of properties) {
  //     // Property verwijderen (cascade zorgt dat bookings/reviews mee verdwijnen)
  //     await axios.delete(`${BASE_URL}/properties/${prop.id}`, {
  //       headers: { Authorization: `Bearer ${token}` },
  //     });
  //   }

  //   const checkProperties = await axios.get(
  //     `${BASE_URL}/properties?hostId=${hostId}`,
  //     {
  //       headers: { Authorization: `Bearer ${token}` },
  //     }
  //   );
  //   console.log(
  //     "NOG properties voor host vóór delete:",
  //     checkProperties.data.properties
  //   );

  //   // b. Nu kun je veilig de host verwijderen
  //   const res = await axios.delete(`${BASE_URL}/hosts/${hostId}`, {
  //     headers: { Authorization: `Bearer ${token}` },
  //   });
  //   expect(res.status).toBe(200);
  //   expect(res.data).toHaveProperty("message");
  // });

  // // 8. Negatieve test: host ophalen na verwijderen
  // it("geeft 404 als host niet meer bestaat (GET /hosts/:id)", async () => {
  //   try {
  //     await axios.get(`${BASE_URL}/hosts/${hostId}`);
  //   } catch (err) {
  //     expect(err.response.status).toBe(404);
  //     expect(err.response.data.message).toMatch(/gevonden/i);
  //   }
  //});
});
