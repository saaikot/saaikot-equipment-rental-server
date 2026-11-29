// server/middleware/auth.middleware.js
const { createRemoteJWKSet, jwtVerify } = require("jose");
const User = require("../models/user.model");

const jwksUrl = `${process.env.BETTER_AUTH_URL || "https://saaikot-equipment-rental-client.vercel.app"}/api/auth/jwks`;
const JWKS = createRemoteJWKSet(new URL(jwksUrl));

const verifyToken = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.split(" ")[1] : null;
    
    if (!token || token === "undefined") {
      return res.status(401).json({ message: "No token provided" });
    }

    // Verify without strict issuer/audience to avoid Vercel URL mismatch issues
    const { payload } = await jwtVerify(token, JWKS);

    const userId = payload.sub || payload.id || payload.userId;
    const userEmail = payload.email;

    let user = null;
    if (userId) user = await User.findById(userId).lean();
    if (!user && userEmail) user = await User.findOne({ email: userEmail }).lean();

    if (!user) {
      return res.status(401).json({ message: "User not found in database" });
    }

    req.user = { 
      id: user._id.toString(), 
      role: user.role, 
      email: user.email, 
      name: user.name 
    };
    
    next();
  } catch (err) {
    console.error("❌ JWT Verification Failed:", err.message);
    return res.status(401).json({ message: "Invalid token", error: err.message });
  }
};

const verifyRenter = (req, res, next) => {
  if (req.user?.role !== "customer") return res.status(403).json({ message: "Customer access only" });
  next();
};
const verifyOwner = (req, res, next) => {
  if (req.user?.role !== "owner") return res.status(403).json({ message: "Owner access only" });
  next();
};
const verifyAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Admin access only" });
  next();
};

module.exports = { verifyToken, verifyRenter, verifyOwner, verifyAdmin };