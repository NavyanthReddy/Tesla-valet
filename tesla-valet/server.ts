import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./src/presentation/api/swagger-spec";

type EventStatus = "pending" | "claimed" | "parked" | "return_requested" | "return_claimed" | "completed" | "cancelled";

type Employee = { id: string; name: string; };
type Car = { id: string; plateNumber: string; model: string; employeeId: string; };
type Attendant = { id: string; name: string; };
type ParkingLocation = { latitude: number; longitude: number; updatedAt: string; };
type ValetEvent = {
    id: string;
    carId: string;
    employeeId: string;
    status: EventStatus;
    version: number;
    claimedBy?: string;
    returnClaimedBy?: string;
    parkingLocation?: ParkingLocation;
    createdAt: string;
    updatedAt: string;
    completedAt?: string;
};

const employees: Employee[] = [
    { id: "emp_001", name: "Alex Rivera" },
    { id: "emp_002", name: "Jordan Chen" },
];

const cars: Car[] = [
    { id: "car_001", plateNumber: "8ABC123", model: "Model 3", employeeId: "emp_001" },
    { id: "car_002", plateNumber: "7XYZ456", model: "Model Y", employeeId: "emp_001" },
    { id: "car_003", plateNumber: "2LMN999", model: "Model S", employeeId: "emp_002" },
];

const attendants: Attendant[] = [
    { id: "att_1", name: "Sam" },
    { id: "att_2", name: "Priya" },
    { id: "att_3", name: "Jordan" },
];

const events: ValetEvent[] = [
    {
        id: "evt_HX2P9R",
        carId: "car_002",
        employeeId: "emp_001",
        status: "parked",
        version: 3,
        claimedBy: "att_2",
        parkingLocation: { latitude: 37.4013, longitude: -122.1126, updatedAt: new Date().toISOString() },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: "evt_N2W6HR",
        carId: "car_001",
        employeeId: "emp_001",
        status: "return_requested",
        version: 4,
        claimedBy: "att_1",
        returnClaimedBy: "att_3",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: "evt_K7M3QN",
        carId: "car_003",
        employeeId: "emp_002",
        status: "pending",
        version: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: "evt_T9F4WB",
        carId: "car_001",
        employeeId: "emp_001",
        status: "claimed",
        version: 2,
        claimedBy: "att_1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
];

const app = express();
const port = Number(process.env.PORT ?? 3000);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const terminalStatuses: EventStatus[] = ["completed", "cancelled"];

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

function getEmployee(id: string | undefined) {
    return employees.find((employee) => employee.id === id) ?? null;
}

function getCar(id: string | undefined) {
    return cars.find((car) => car.id === id) ?? null;
}

function getAttendant(id: string | undefined) {
    return attendants.find((attendant) => attendant.id === id) ?? null;
}

function getActiveEventForCar(carId: string) {
    return events.find((event) => event.carId === carId && !terminalStatuses.includes(event.status)) ?? null;
}

function getEvent(id: string) {
    return events.find((event) => event.id === id) ?? null;
}

function serializeEvent(event: ValetEvent) {
    return {
        ...event,
        car: getCar(event.carId),
        employee: getEmployee(event.employeeId),
        attendant: event.claimedBy ? getAttendant(event.claimedBy) : null,
        returnAttendant: event.returnClaimedBy ? getAttendant(event.returnClaimedBy) : null,
    };
}

function readEmployeeId(queryValue: unknown) {
    return Array.isArray(queryValue) ? queryValue[0] : queryValue ? String(queryValue) : undefined;
}

app.get("/api/cars", (req, res) => {
    const employeeId = readEmployeeId(req.query.employeeId);
    const filteredCars = employeeId ? cars.filter((car) => car.employeeId === employeeId) : cars;
    res.json({ cars: filteredCars });
});

app.get("/api/cars/:id", (req, res) => {
    const car = getCar(req.params.id);
    if (!car) {
        res.status(404).json({ error: "car_not_found" });
        return;
    }

    const employee = getEmployee(car.employeeId);
    const activeEvent = getActiveEventForCar(car.id);
    res.json({ car, employee, activeEvent: activeEvent ? serializeEvent(activeEvent) : null });
});

app.get("/api/events", (req, res) => {
    const employeeId = readEmployeeId(req.query.employeeId);
    const filteredEvents = employeeId ? events.filter((event) => event.employeeId === employeeId) : events;
    res.json({ events: filteredEvents.map(serializeEvent) });
});

app.get("/api/events/:id", (req, res) => {
    const event = getEvent(req.params.id);
    if (!event) {
        res.status(404).json({ error: "event_not_found" });
        return;
    }

    res.json({ event: serializeEvent(event) });
});

app.post("/api/events", (req, res) => {
    const { carId, attendantId } = req.body as { carId?: string; attendantId?: string };
    const attendant = getAttendant(attendantId);
    if (!attendant) {
        res.status(400).json({ error: "attendant_not_found" });
        return;
    }

    const car = getCar(carId);
    if (!car) {
        res.status(404).json({ error: "car_not_found" });
        return;
    }

    const current = getActiveEventForCar(car.id);
    if (current) {
        res.status(409).json({ error: "event_already_active", current: serializeEvent(current) });
        return;
    }

    const event: ValetEvent = {
        id: `evt_${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        carId: car.id,
        employeeId: car.employeeId,
        status: "pending",
        version: 1,
        claimedBy: undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    events.push(event);
    res.status(201).json({ event: serializeEvent(event) });
});

app.patch("/api/events/:id", (req, res) => {
    const event = getEvent(req.params.id);
    if (!event) {
        res.status(404).json({ error: "event_not_found" });
        return;
    }

    const { action, expectedVersion, attendantId, location } = req.body as {
        action?: string;
        expectedVersion?: number;
        attendantId?: string;
        location?: { latitude: number; longitude: number; };
    };

    if (typeof expectedVersion !== "number" || expectedVersion !== event.version) {
        res.status(409).json({ error: "version_conflict", current: serializeEvent(event) });
        return;
    }

    const attendant = attendantId ? getAttendant(attendantId) : null;
    if (!attendant && (action === "claim" || action === "claim_return")) {
        res.status(400).json({ error: "attendant_not_found" });
        return;
    }

    if (action === "claim") {
        if (event.status !== "pending") {
            res.status(409).json({ error: "already_claimed", current: serializeEvent(event) });
            return;
        }
        if (event.claimedBy && event.claimedBy !== attendantId) {
            res.status(409).json({ error: "already_claimed", current: serializeEvent(event) });
            return;
        }
        event.claimedBy = attendantId;
        event.status = "claimed";
        event.updatedAt = new Date().toISOString();
        event.version += 1;
        res.json({ event: serializeEvent(event) });
        return;
    }

    if (action === "park") {
        if (event.status !== "claimed") {
            res.status(409).json({ error: "invalid_transition", current: serializeEvent(event) });
            return;
        }
        if (!location) {
            res.status(400).json({ error: "location_required" });
            return;
        }
        event.status = "parked";
        event.parkingLocation = { latitude: location.latitude, longitude: location.longitude, updatedAt: new Date().toISOString() };
        event.updatedAt = new Date().toISOString();
        event.version += 1;
        res.json({ event: serializeEvent(event) });
        return;
    }

    if (action === "request_return") {
        if (event.status !== "parked") {
            res.status(409).json({ error: "invalid_transition", current: serializeEvent(event) });
            return;
        }
        event.status = "return_requested";
        event.updatedAt = new Date().toISOString();
        event.version += 1;
        res.json({ event: serializeEvent(event) });
        return;
    }

    if (action === "claim_return") {
        if (event.status !== "return_requested") {
            res.status(409).json({ error: "invalid_transition", current: serializeEvent(event) });
            return;
        }
        if (event.returnClaimedBy && event.returnClaimedBy !== attendantId) {
            res.status(409).json({ error: "return_already_claimed", current: serializeEvent(event) });
            return;
        }
        event.returnClaimedBy = attendantId;
        event.status = "return_claimed";
        event.updatedAt = new Date().toISOString();
        event.version += 1;
        res.json({ event: serializeEvent(event) });
        return;
    }

    if (action === "deliver") {
        if (event.status !== "return_claimed") {
            res.status(409).json({ error: "invalid_transition", current: serializeEvent(event) });
            return;
        }
        event.status = "completed";
        event.completedAt = new Date().toISOString();
        event.updatedAt = new Date().toISOString();
        event.version += 1;
        res.json({ event: serializeEvent(event) });
        return;
    }

    res.status(400).json({ error: "unsupported_action" });
});

app.get("/api/events/lookup", (req, res) => {
    const plate = readEmployeeId(req.query.plate)?.toLowerCase();
    const employeeId = readEmployeeId(req.query.employeeId);
    const car = cars.find((candidate) => candidate.employeeId === employeeId && candidate.plateNumber.toLowerCase() === plate);
    if (!car) {
        res.status(404).json({ error: "car_not_found" });
        return;
    }

    const activeEvent = getActiveEventForCar(car.id);
    if (!activeEvent) {
        res.status(404).json({ error: "no_active_event", car });
        return;
    }

    res.json({ event: serializeEvent(activeEvent) });
});

app.use((req, res) => {
    res.status(404).json({ error: "route_not_found" });
});

app.listen(port, () => {
    console.log(`Tesla valet API running at http://localhost:${port}`);
    console.log(`Swagger docs available at http://localhost:${port}/api-docs`);
});
