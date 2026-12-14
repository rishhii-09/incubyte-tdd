import type { RequestHandler } from "express";
import { eventService } from "../services/event.service";
import {
  eventIdSchema,
  eventSearchSchema
} from "../validators/event.validators";

export const createEvent: RequestHandler = async (request, response) => {
  response.status(201).json(await eventService.create(request.body));
};

export const listUpcomingEvents: RequestHandler = async (_request, response) => {
  response.status(200).json(await eventService.listUpcoming());
};

export const searchEvents: RequestHandler = async (request, response) => {
  const filters = eventSearchSchema.parse(request.query);
  response.status(200).json(await eventService.search(filters));
};

export const updateEvent: RequestHandler = async (request, response) => {
  const { id } = eventIdSchema.parse(request.params);
  response.status(200).json(await eventService.update(id, request.body));
};

export const deleteEvent: RequestHandler = async (request, response) => {
  const { id } = eventIdSchema.parse(request.params);
  await eventService.delete(id);
  response.status(204).end();
};
