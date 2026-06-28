import { userRepository } from "../repositories/user.repository";
import { hashPassword, comparePassword } from "../utils/password";
import { generateToken, JWTPayload } from "../utils/jwt";
import { ConflictError, UnauthorizedError } from "../../utils/errors";

export const registerService = async (
  email: string,
  password: string,
  name: string
) => {
  const existingUser = await userRepository.findByEmail(email);

  if (existingUser) {
    throw new ConflictError("User already exists");
  }

  const hashedPassword = await hashPassword(password);

  const user = await userRepository.create({
    email,
    password: hashedPassword,
    name,
  });

  const payload: JWTPayload = {
    userId: user._id.toString(),
    email: user.email,
  };

  const token = generateToken(payload);

  return {
    token,
    user: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    },
  };
};

export const loginService = async (email: string, password: string) => {
  const user = await userRepository.findByEmail(email);

  if (!user) {
    throw new UnauthorizedError("Invalid credentials");
  }

  const isValid = await comparePassword(password, user.password);

  if (!isValid) {
    throw new UnauthorizedError("Invalid credentials");
  }

  const payload: JWTPayload = {
    userId: user._id.toString(),
    email: user.email,
  };

  const token = generateToken(payload);

  return {
    token,
    user: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    },
  };
};