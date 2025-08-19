import { describe, it, expect } from "vitest";
import axios from "axios";

const BASE_URL = "http://localhost:3000";

describe("Bookings authenticatie & aanmaken", () => {
  it("weigert booking zonder token", async () => {
    let errorStatus;
    try {
      await axios.post(`${BASE_URL}/bookings`, {
        propertyId: "j2345678-90f1-2345-6789-abcdef012345", // Malibu Beachfront Villa
        checkinDate: "2025-08-01",
        checkoutDate: "2025-08-05",
        numberOfGuests: 2,
        totalPrice: 1241,
        bookingStatus: "confirmed",
      });
    } catch (err) {
      errorStatus = err.response?.status;
    }
    expect([401, 403]).toContain(errorStatus);
  });

  it("accepteert booking mét geldig token", async () => {
    // 1. Login en haal token op (zorg dat deze user bestaat in je DB!)
    const loginRes = await axios.post(`${BASE_URL}/login`, {
      username: "jdoe", // je test user
      password: "password123", // test password
    });
    const token = loginRes.data.token;
    expect(token).toBeDefined();

    // 2. Booking aanmaken met Bearer token
    const bookingRes = await axios.post(
      `${BASE_URL}/bookings`,
      {
        propertyId: "j2345678-90f1-2345-6789-abcdef012345", // Malibu Beachfront Villa
        checkinDate: "2025-08-01",
        checkoutDate: "2025-08-05",
        numberOfGuests: 2,
        totalPrice: 1241,
        bookingStatus: "confirmed",
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    expect(bookingRes.status).toBe(201);
    expect(bookingRes.data).toHaveProperty("id"); // Booking ID moet aanwezig zijn
    expect(bookingRes.data.propertyId).toBe(
      "j2345678-90f1-2345-6789-abcdef012345"
    );
    expect(bookingRes.data.numberOfGuests).toBe(2);
    expect(bookingRes.data.bookingStatus).toBe("confirmed");
  });
});
