import type { RequestHandler } from "express";
import { eventService } from "../services/event.service";
import {
  eventIdSchema,
  eventSearchSchema
} from "../validators/event.validators";

export const createEvent: RequestHandler = async (request, response) => {
  const event = await eventService.create(request.body);
  response.status(201).json(event);
};

export const listUpcomingEvents: RequestHandler = async (_request, response) => {
  const events = await eventService.listUpcoming();
  response.status(200).json(events);
};

export const searchEvents: RequestHandler = async (request, response) => {
  const filters = eventSearchSchema.parse(request.query);
  const events = await eventService.search(filters);
  response.status(200).json(events);
};

export const updateEvent: RequestHandler = async (request, response) => {
  const { id } = eventIdSchema.parse(request.params);
  const event = await eventService.update(id, request.body);
  response.status(200).json(event);
};

export const deleteEvent: RequestHandler = async (request, response) => {
  const { id } = eventIdSchema.parse(request.params);
  await eventService.delete(id);
  response.status(204).end();
};
