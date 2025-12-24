import mssql from "mssql";
import { Router } from "express";
import bcrypt from "bcrypt";
import { getConnection } from "../db.js"; // <--- Import the helper (go up one folder)
import jwt from "jsonwebtoken";
import 'dotenv/config';

const router = Router();

router.get("/", async (req, res) => {
  try {
    // OLD: const pool = await mssql.connect(req.app.get('dbConfig'));
    // NEW: Use the shared connection
    const pool = await getConnection();

    const result = await pool
      .request()
      .query(
        "SELECT Id, Felhasznalonev as Username, Email, Jelszo as Password, CsaladNev as FamilyName, KeresztNev as Name, SzuletesiDatum as BirthDate, CsatlakozasDatum as CreationDate, Telefonszam as PhoneNumber, Kertesz as Gardener FROM Felhasznalo"
      );
    res.json(result.recordset);
  } catch (err) {
    console.error("Database query error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await getConnection(); // <--- Updated
    const result = await pool
      .request()
      .input("id", mssql.Int, id)
      .query(
        "SELECT Id, Felhasznalonev as Username, Email, Jelszo as Password, CsaladNev as FamilyName, KeresztNev as Name, SzuletesiDatum as BirthDate, CsatlakozasDatum as CreationDate, Telefonszam as PhoneNumber, Kertesz as Gardener FROM Felhasznalo WHERE Id = @id"
      );

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("Database query error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/", async (req, res) => {
  const {
    username,
    email,
    password,
    familyName,
    name,
    birthDate,
    creationDate,
    phoneNumber,
    gardener,
  } = req.body;
  try {
    const saltRounds = 15;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const pool = await getConnection(); // <--- Updated
    const result = await pool
      .request()
      .input("username", mssql.NVarChar, username)
      .input("email", mssql.NVarChar, email)
      .input("password", mssql.NVarChar, hashedPassword)
      .input("familyName", mssql.NVarChar, familyName)
      .input("name", mssql.NVarChar, name)
      .input("birthDate", mssql.Date, birthDate)
      .input("creationDate", mssql.Date, creationDate)
      .input("phoneNumber", mssql.NVarChar, phoneNumber)
      .input("gardener", mssql.Bit, gardener)
      .query(
        "INSERT INTO Felhasznalo (Felhasznalonev, Email, Jelszo, CsaladNev, KeresztNev, SzuletesiDatum, CsatlakozasDatum, Telefonszam, Kertesz) VALUES (@username, @email, @password, @familyName, @name, @birthDate, @creationDate, @phoneNumber, @gardener); SELECT SCOPE_IDENTITY() AS Id;"
      );

    res.status(201).json({ id: result.recordset[0].Id });
  } catch (err) {
    console.error("Database insert error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const {
    username,
    email,
    password,
    familyName,
    name,
    birthDate,
    creationDate,
    phoneNumber,
    gardener,
  } = req.body;

  try {
    const pool = await getConnection(); // <--- Updated
    const updates = [];

    let request = pool.request().input("id", mssql.Int, id);

    if (password !== undefined) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updates.push("Jelszo = @password");
      request.input("password", mssql.NVarChar, hashedPassword);
    }

    // ... (Rest of your PATCH logic remains exactly the same, just the connection changed) ...
    // Note: I am abbreviating here to save space, but keep your existing field checks!

    if (username !== undefined) {
      updates.push("Felhasznalonev = @username");
      request.input("username", mssql.NVarChar, username);
    }
    if (email !== undefined) {
      updates.push("Email = @email");
      request.input("email", mssql.NVarChar, email);
    }
    if (familyName !== undefined) {
      updates.push("CsaladNev = @familyName");
      request.input("familyName", mssql.NVarChar, familyName);
    }
    if (name !== undefined) {
      updates.push("KeresztNev = @name");
      request.input("name", mssql.NVarChar, name);
    }
    if (birthDate !== undefined) {
      updates.push("SzuletesiDatum = @birthDate");
      request.input("birthDate", mssql.Date, birthDate);
    }
    if (creationDate !== undefined) {
      updates.push("CsatlakozasDatum = @creationDate");
      request.input("creationDate", mssql.Date, creationDate);
    }
    if (phoneNumber !== undefined) {
      updates.push("Telefonszam = @phoneNumber");
      request.input("phoneNumber", mssql.NVarChar, phoneNumber);
    }
    if (gardener !== undefined) {
      updates.push("Kertesz = @gardener");
      request.input("gardener", mssql.Bit, gardener);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    const result = await request.query(
      `UPDATE Felhasznalo SET ${updates.join(", ")} WHERE Id = @id`
    );

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User updated successfully" });
  } catch (err) {
    console.error("Database update error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await getConnection(); // <--- Updated
    const result = await pool
      .request()
      .input("id", mssql.Int, id)
      .query("DELETE FROM Felhasznalo WHERE Id = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Database delete error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const {
    username,
    email,
    password,
    familyName,
    name,
    birthDate,
    creationDate,
    phoneNumber,
    gardener,
  } = req.body;

  if (
    !username ||
    !email ||
    !password ||
    !familyName ||
    !name ||
    !birthDate ||
    !creationDate ||
    !phoneNumber ||
    gardener === undefined
  ) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const pool = await getConnection(); // <--- Updated
    const result = await pool
      .request()
      .input("id", mssql.Int, id)
      .input("username", mssql.NVarChar, username)
      .input("email", mssql.NVarChar, email)
      .input("password", mssql.NVarChar, hashedPassword)
      .input("familyName", mssql.NVarChar, familyName)
      .input("name", mssql.NVarChar, name)
      .input("birthDate", mssql.Date, birthDate)
      .input("creationDate", mssql.Date, creationDate)
      .input("phoneNumber", mssql.NVarChar, phoneNumber)
      .input("gardener", mssql.Bit, gardener)
      .query(
        "UPDATE Felhasznalo SET Felhasznalonev = @username, Email = @email, Jelszo = @password, CsaladNev = @familyName, KeresztNev = @name, SzuletesiDatum = @birthDate, CsatlakozasDatum = @creationDate, Telefonszam = @phoneNumber, Kertesz = @gardener WHERE Id = @id"
      );

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User replaced successfully" });
  } catch (err) {
    console.error("Database update error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  // 1. Basic Validation
  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Username and password are required" });
  }

  try {
    const pool = await getConnection();

    // 2. Find the user by Username
    const result = await pool
      .request()
      .input("username", mssql.NVarChar, username)
      .query(
        "SELECT Id, Felhasznalonev, Jelszo FROM Felhasznalo WHERE Felhasznalonev = @username"
      );

    const user = result.recordset[0];

    // 3. Check if user exists
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // 4. Compare the provided password with the stored hash
    // Note: 'Jelszo' is the column name in your DB
    const match = await bcrypt.compare(password, user.Jelszo);

    if (match) {
      // 1. Create the "Digital Passport" (Token)
      const token = jwt.sign(
        {
          id: user.Id,
          username: user.Felhasznalonev,
        },
        process.env.JWT_SECRET, // 🔒 In a real app, this goes in your .env file
        { expiresIn: "1h" } // Token expires in 1 hour
      );

      // 2. Send the token to the frontend
      res.json({
        message: "Login successful",
        token: token, // <--- The new key ingredient!
        user: {
          id: user.Id,
          username: user.Felhasznalonev,
        },
      });
    } else {
      // 6. Wrong password
      return res.status(401).json({ error: "Invalid credentials" });
    }
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
