import { describe, it, expect, vi } from "vitest";
import authLocal from "../middleware/authLocal.js";
import jwt from "jsonwebtoken";

describe("authLocal middleware", () => {
  it("accepteert geldig Bearer-token", async () => {
    const payload = { id: 42, username: "jdoe" };
    const token = jwt.sign(payload, "my-secret-key");
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = { status: vi.fn(() => res), json: vi.fn() };
    const next = vi.fn();

    await authLocal(req, res, next);

    expect(req.user).toMatchObject(payload);
    expect(next).toHaveBeenCalled();
  });

  it("weigert request zonder token", async () => {
    const req = { headers: {} };
    const res = { status: vi.fn(() => res), json: vi.fn() };
    const next = vi.fn();

    await authLocal(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Geen geldige token gevonden in de Authorization header.",
    });
    expect(next).not.toHaveBeenCalled();
  });
});
