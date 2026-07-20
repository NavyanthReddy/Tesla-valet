import { AppContainer } from "../../infrastructure/config/app-container";
import { CarController, createCarRoutes } from "./cars/car-controller";
import { EventController, createEventRoutes } from "./events/event-controller";
import type { RouteDefinition } from "./types";

export function createApiRoutes(container: AppContainer = new AppContainer()): RouteDefinition[] {
    const carController = new CarController(container.carService);
    const eventController = new EventController(container.eventService);

    return [
        ...createCarRoutes(carController),
        ...createEventRoutes(eventController),
    ];
}
