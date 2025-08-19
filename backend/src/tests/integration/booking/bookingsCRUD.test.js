import axios from "axios";
import { describe, it, expect, beforeAll } from "vitest";

const BASE_URL = "http://localhost:3000";

let token, userId, propertyId, amenityId, bookingId;

const timestamp = Date.now();
const username = `testbooking_${timestamp}`;
const email = `testbooking${timestamp}@example.com`;

describe("Booking CRUD - Happy Flow", () => {
  //  1. Maak een user aan, log in en maak een amenity aan
  beforeAll(async () => {
    // Nieuwe user aanmaken
    const resUser = await axios.post(`${BASE_URL}/users`, {
      username,
      password: "booking123",
      name: "Test Booking",
      email,
      phoneNumber: "0612345678",
      profilePicture: "",
    });
    userId = resUser.data.id;

    // Login
    const resLogin = await axios.post(`${BASE_URL}/login`, {
      username,
      password: "booking123",
    });
    token = resLogin.data.token;

    // Amenity aanmaken
    const resAmenity = await axios.post(
      `${BASE_URL}/amenities`,
      { name: "Sauna" },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    amenityId = resAmenity.data.id;
  });

  // 2. Property aanmaken
  it("maakt een nieuwe property aan voor de booking", async () => {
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
    propertyId = res.data.id;
    //check dat de amenity gekoppeld is
    expect(res.data.amenities.some((a) => a.id === amenityId)).toBe(true);
  });

  // 3. Booking aanmaken
  it("maakt een booking aan (POST /bookings)", async () => {
    const res = await axios.post(
      `${BASE_URL}/bookings`,
      {
        userId,
        propertyId,
        checkinDate: "2025-07-01",
        checkoutDate: "2025-07-03",
        numberOfGuests: 2,
        totalPrice: 250,
        bookingStatus: "bevestigd",
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(res.status).toBe(201);
    expect(res.data).toHaveProperty("id");
    expect(res.data.userId).toBe(userId);
    expect(res.data.propertyId).toBe(propertyId);
    bookingId = res.data.id;
  });

  // 4. GET booking
  it("haalt de booking op (GET /bookings/:id)", async () => {
    const res = await axios.get(`${BASE_URL}/bookings/${bookingId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty("id");
    expect(res.data.userId).toBe(userId);
    expect(res.data.propertyId).toBe(propertyId);
  });

  // 5. Update booking
  it("update de booking (PUT /bookings/:id)", async () => {
    const res = await axios.put(
      `${BASE_URL}/bookings/${bookingId}`,
      {
        bookingStatus: "geannuleerd",
        totalPrice: 150,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(res.status).toBe(200);
    expect(res.data.bookingStatus).toBe("geannuleerd");
    expect(res.data.totalPrice).toBe(150);
  });

  // 6. Delete booking
  it("verwijdert de booking (DELETE /bookings/:id)", async () => {
    const res = await axios.delete(`${BASE_URL}/bookings/${bookingId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty("message");
  });

  // 7. Check op 404 na verwijderen
  it("geeft 404 als booking niet meer bestaat (GET /bookings/:id)", async () => {
    try {
      await axios.get(`${BASE_URL}/bookings/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      expect(err.response.status).toBe(404);
      expect(err.response.data.message).toMatch(/gevonden/i);
    }
  });
});
