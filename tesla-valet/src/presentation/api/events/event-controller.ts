import { EventService } from "../../../application/services/event-service";
import type { CreateEventDto, EventStatusUpdateDto } from "../../../application/dto/valet-dto";
import type { ValetEvent } from "../../../domain/entities";
import type { HttpHandler, RouteDefinition } from "../types";
import { withErrorHandling } from "../middleware/error-handler";

export class EventController {
    constructor(private readonly eventService: EventService) {}

    public list: HttpHandler = withErrorHandling(async (_req, res) => {
        const events = await this.eventService.getAllEvents();
        res.statusCode = 200;
        res.json(events);
    });

    public getById: HttpHandler = withErrorHandling(async (req, res) => {
        const event = await this.eventService.getEventById(req.params?.id ?? "");
        res.statusCode = event ? 200 : 404;
        res.json(event ?? { message: "Event not found" });
    });

    public create: HttpHandler = withErrorHandling(async (req, res) => {
        const payload = (req.body ?? {}) as CreateEventDto;
        const event: ValetEvent = {
            id: `event-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...payload,
        };

        await this.eventService.createEvent(event);
        res.statusCode = 201;
        res.json(event);
    });

    public updateStatus: HttpHandler = withErrorHandling(async (req, res) => {
        const payload = (req.body ?? {}) as EventStatusUpdateDto;
        const event = await this.eventService.updateEventStatus(req.params?.id ?? "", payload.status);

        res.statusCode = event ? 200 : 404;
        res.json(event ?? { message: "Event not found" });
    });

    public getByEmployee: HttpHandler = withErrorHandling(async (req, res) => {
        const events = await this.eventService.getEventsByEmployee(req.params?.employeeId ?? "");
        res.statusCode = 200;
        res.json(events);
    });
}

export function createEventRoutes(controller: EventController): RouteDefinition[] {
    return [
        { method: "GET", path: "/events", handler: controller.list },
        { method: "GET", path: "/events/:id", handler: controller.getById },
        { method: "POST", path: "/events", handler: controller.create },
        { method: "PATCH", path: "/events/:id/status", handler: controller.updateStatus },
        { method: "GET", path: "/employees/:employeeId/events", handler: controller.getByEmployee },
    ];
}
