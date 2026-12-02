import { describe, it, expect } from 'vitest'
import { validateRegistration as v } from './validate.js'

const ok = { name: "A", email: "a@b.com", phone: "9876543210", city: "Patiala", password: "123456", role: "user" }

describe("White box: all 6 independent paths", () => {
  it("Path 1: missing field", () => expect(v({ ...ok, name: "" })).toMatch(/required/))
  it("Path 2: short password", () => expect(v({ ...ok, password: "12345" })).toMatch(/Password/))
  it("Path 3: bad phone", () => expect(v({ ...ok, phone: "98765" })).toMatch(/Phone/))
  it("Path 4: invalid role", () => expect(v({ ...ok, role: "admin" })).toMatch(/role/))
  it("Path 5: donor without group", () => expect(v({ ...ok, role: "donor", bloodGroup: "" })).toMatch(/blood group/))
  it("Path 6: valid input", () => expect(v(ok)).toBeNull())
})

describe("Black box: boundary value analysis", () => {
  it("password 5 chars invalid", () => expect(v({ ...ok, password: "12345" })).not.toBeNull())
  it("password 6 chars valid", () => expect(v({ ...ok, password: "123456" })).toBeNull())
  it("password 7 chars valid", () => expect(v({ ...ok, password: "1234567" })).toBeNull())
  it("phone 9 digits invalid", () => expect(v({ ...ok, phone: "987654321" })).not.toBeNull())
  it("phone 10 digits valid", () => expect(v({ ...ok, phone: "9876543210" })).toBeNull())
  it("phone 11 digits invalid", () => expect(v({ ...ok, phone: "98765432101" })).not.toBeNull())
})

describe("Black box: equivalence partitioning", () => {
  it("phone with letters invalid", () => expect(v({ ...ok, phone: "98765abcde" })).not.toBeNull())
  it("valid role donor + valid group", () => expect(v({ ...ok, role: "donor", bloodGroup: "O+" })).toBeNull())
  it("invalid blood group C+", () => expect(v({ ...ok, role: "donor", bloodGroup: "C+" })).not.toBeNull())
  it("empty password invalid", () => expect(v({ ...ok, password: "" })).not.toBeNull())
})