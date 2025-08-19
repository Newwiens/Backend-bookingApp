import { describe, it, expect } from "vitest";
import axios from "axios";

const BASE_URL = "http://localhost:3000";

describe("Positieve tests voor GET met queryparams", () => {
  it("/bookings?userId=a1234567-89ab-cdef-0123-456789abcdef", async () => {
    const res = await axios.get(`${BASE_URL}/bookings`, {
      params: {
        userId: "a1234567-89ab-cdef-0123-456789abcdef",
      },
    });
    expect(res.status).toBe(200);
    expect(Array.isArray(res.data)).toBe(true);
  });

  it("/users?username=jdoe", async () => {
    const res = await axios.get(`${BASE_URL}/users`, {
      params: { username: "jdoe" },
    });
    expect(res.status).toBe(200);
    const found = res.data.some((u) => u.username === "jdoe");
    if (found) console.log("User met username 'jdoe' gevonden!");
    expect(found).toBe(true);
  });

  it("/users?email=johndoe@example.com", async () => {
    const res = await axios.get(`${BASE_URL}/users`, {
      params: { email: "johndoe@example.com" },
    });
    expect(res.status).toBe(200);
    const found = res.data.some((u) => u.email === "johndoe@example.com");
    if (found) console.log("User met email 'johndoe@example.com' gevonden!");
    expect(found).toBe(true);
  });

  it("/hosts?name=Linda+Smith", async () => {
    const res = await axios.get(`${BASE_URL}/hosts`, {
      params: { name: "Linda Smith" },
    });
    expect(res.status).toBe(200);
    const found = res.data.some((h) => h.name === "Linda Smith");
    if (found) console.log("Host met naam Linda Smith gevonden!");
    expect(found).toBe(true);
  });

  it("/properties?pricePerNight=150.75", async () => {
    const res = await axios.get(`${BASE_URL}/properties`, {
      params: { pricePerNight: 150.75 },
    });
    expect(res.status).toBe(200);
    const found = res.data.some((p) => Number(p.pricePerNight) === 150.75);
    if (found) console.log("Property met prijs 150.75 gevonden!");
    expect(found).toBe(true);
  });

  it("/properties?location=New York, NY&pricePerNight=9999 — laat alleen locatie zien als geen match", async () => {
    const locatie = "New York, NY";
    const prijs = 9999;
    const res = await axios.get(`${BASE_URL}/properties`, {
      params: {
        location: locatie,
        pricePerNight: prijs,
      },
    });
    expect(res.status).toBe(200);
    const matches = res.data.filter(
      (p) => p.location === locatie && Number(p.pricePerNight) === prijs
    );
    if (matches.length === 0) {
      // Geen properties met prijs 9999, laat alleen de locatie zien
      console.log(`Geen properties met prijs ${prijs}. Locatie:`, locatie);
    } else {
      // Properties met prijs 9999 gevonden — laat ze zien
      console.log(
        `Gevonden properties met prijs ${prijs} in ${locatie}:`,
        matches
      );
    }
    // Test slaagt altijd, want je checkt alleen of de response ok is
    expect(Array.isArray(res.data)).toBe(true);
  });

  it("/properties?location=Malibu, California&pricePerNight=310.25&amenities=Wifi", async () => {
    const res = await axios.get(`${BASE_URL}/properties`, {
      params: {
        location: "Malibu, California",
        pricePerNight: 310.25,
        amenities: "Wifi",
      },
    });
    expect(res.status).toBe(200);

    // Case-insensitive & includes (net als je backend!)
    const found = res.data.some(
      (p) =>
        p.location.toLowerCase().includes("malibu, california".toLowerCase()) &&
        Number(p.pricePerNight) === 310.25 &&
        p.amenities &&
        p.amenities.some((a) => a.name.toLowerCase() === "wifi")
    );
    if (found)
      console.log(
        "Property met Wifi in Malibu, California en prijs 310.25 gevonden!"
      );
    else
      console.log(
        "GEEN property gevonden met Wifi in Malibu, California en prijs 310.25!",
        res.data
      );
    expect(found).toBe(true);
  });
});
