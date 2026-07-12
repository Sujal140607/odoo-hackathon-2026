import jwt from "jsonwebtoken";
import config from "../config/config.js";

const generateToken = (payload) => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, config.jwtSecret);
};

export { generateToken, verifyToken };
