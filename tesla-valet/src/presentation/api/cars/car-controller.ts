import { CarService } from "../../../application/services/car-service";
import type { CreateCarDto } from "../../../application/dto/valet-dto";
import type { Car } from "../../../domain/entities";
import type { HttpHandler, RouteDefinition } from "../types";
import { withErrorHandling } from "../middleware/error-handler";

export class CarController {
    constructor(private readonly carService: CarService) {}

    public list: HttpHandler = withErrorHandling(async (_req, res) => {
        const cars = await this.carService.getAllCars();
        res.statusCode = 200;
        res.json(cars);
    });

    public getById: HttpHandler = withErrorHandling(async (req, res) => {
        const car = await this.carService.getCarById(req.params?.id ?? "");
        res.statusCode = car ? 200 : 404;
        res.json(car ?? { message: "Car not found" });
    });

    public create: HttpHandler = withErrorHandling(async (req, res) => {
        const payload = (req.body ?? {}) as CreateCarDto;
        const car: Car = {
            id: `car-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            ...payload,
        };

        await this.carService.createCar(car);
        res.statusCode = 201;
        res.json(car);
    });

    public assignEmployee: HttpHandler = withErrorHandling(async (req, res) => {
        const carId = req.params?.id ?? "";
        const payload = (req.body ?? {}) as { employeeId: string };

        await this.carService.assignCarToEmployee(carId, payload.employeeId);
        res.statusCode = 200;
        res.json({ success: true, carId, employeeId: payload.employeeId });
    });

    public getActiveEvent: HttpHandler = withErrorHandling(async (req, res) => {
        const event = await this.carService.getActiveEvent(req.params?.id ?? "");
        res.statusCode = 200;
        res.json(event);
    });
}

export function createCarRoutes(controller: CarController): RouteDefinition[] {
    return [
        { method: "GET", path: "/cars", handler: controller.list },
        { method: "GET", path: "/cars/:id", handler: controller.getById },
        { method: "POST", path: "/cars", handler: controller.create },
        { method: "POST", path: "/cars/:id/assign", handler: controller.assignEmployee },
        { method: "GET", path: "/cars/:id/events/active", handler: controller.getActiveEvent },
    ];
}
