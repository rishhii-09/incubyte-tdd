import type { RequestHandler } from "express";
import { authService } from "../services/auth.service";

export const register: RequestHandler = async (request, response) => {
  const result = await authService.register(request.body);
  response.status(201).json(result);
};

export const login: RequestHandler = async (request, response) => {
  const result = await authService.login(request.body);
  response.status(200).json(result);
};

