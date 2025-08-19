import { describe, it, expect } from "vitest";
import axios from "axios";

const BASE_URL = "http://localhost:3000";

describe("Cascade delete - user & bookings/reviews", () => {
  //varaibke maken voor token, userId, bookingId, reviewId;
  let token, userId, bookingId, reviewId;

  //username opslaan tijdelijk timestamp
  const timestamp = Date.now();
  const username = `testDeleteProperty_${timestamp}`;

  it("maakt user, booking, review en verwijdert user (cascade test)", async () => {
    // User nieuw aanmaken
    const userRes = await axios.post(`${BASE_URL}/users`, {
      username: username, //unieke naam + datum generen
      password: "test125",
      name: "testDeleteProperty",
      email: `cascade${timestamp}@example.com`,
      phoneNumber: "000-000-0000",
      profilePicture: "",
    });
    userId = userRes.data.id;

    //inlog met nieuwe user
    const loginRes = await axios.post(`${BASE_URL}/login`, {
      username: username,
      password: "test125",
    });
    token = loginRes.data.token;
    expect(token).toBeDefined();

    //nieuwe user Maak een property
    const propertyRes = await axios.post(
      `${BASE_URL}/properties`,
      {
        title: "testDeleteProperty",
        description: "testDeleteProperty",
        location: "testDeleteProperty",
        pricePerNight: 50,
        bedroomCount: 1,
        bathRoomCount: 1,
        maxGuestCount: 1,
        rating: 5,
        hostId: "e2345678-90bc-def0-0123-456789abcdef", // (pas eventueel aan als host verplicht is)
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const propertyId = propertyRes.data.id;

    //Maak een booking aan
    const bookingRes = await axios.post(
      `${BASE_URL}/bookings`,
      {
        propertyId,
        checkinDate: "2025-08-01",
        checkoutDate: "2025-08-05",
        numberOfGuests: 1,
        totalPrice: 1200,
        bookingStatus: "confirmed",
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    bookingId = bookingRes.data.id;

    //Maak een review aan
    const reviewRes = await axios.post(
      `${BASE_URL}/reviews`,
      {
        propertyId,
        rating: 10,
        comment: "testDeleteProperty",
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    reviewId = reviewRes.data.id;

    //Verwijder de user
    //De bookings/reviews moeten mee verwijderd worden!
    const deleteRes = await axios.delete(`${BASE_URL}/users/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log("DELETE USER RESPONSE", deleteRes.status, deleteRes.data);

    expect(deleteRes.status).toBe(200);

    // 7. Controleer: bookings en reviews moeten verwijderd zijn!
    let booking404 = false,
      review404 = false;
    try {
      await axios.get(`${BASE_URL}/bookings/${bookingId}`);
    } catch (err) {
      booking404 = err.response?.status === 404;
    }
    try {
      await axios.get(`${BASE_URL}/reviews/${reviewId}`);
    } catch (err) {
      review404 = err.response?.status === 404;
    }
    expect(booking404).toBe(true);
    expect(review404).toBe(true);
  });
});
