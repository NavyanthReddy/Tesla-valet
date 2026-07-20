import { EventStatus } from "../../domain/entities";
import type { ValetEvent } from "../../domain/entities";
import type { EventRepository } from "../../domain/interfaces";
import { InMemoryStore } from "../storage/in-memory-store";

export class InMemoryEventRepository implements EventRepository {
    constructor(private readonly store: InMemoryStore<ValetEvent> = new InMemoryStore<ValetEvent>()) {}

    public async getAll(): Promise<ValetEvent[]> {
        return this.store.getAll();
    }

    public async getById(id: string): Promise<ValetEvent | null> {
        return this.store.getById(id);
    }

    public async getActiveByCarId(carId: string): Promise<ValetEvent | null> {
        const activeEvents = this.store
            .getAll()
            .filter((event) => event.carId === carId && ![EventStatus.Completed, EventStatus.Cancelled].includes(event.status))
            .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

        return activeEvents[0] ?? null;
    }

    public async getByEmployee(employeeId: string): Promise<ValetEvent[]> {
        return this.store.getAll().filter((event) => event.employeeId === employeeId);
    }

    public async save(event: ValetEvent): Promise<void> {
        this.store.save(event);
    }

    public async update(event: ValetEvent): Promise<void> {
        this.store.update(event);
    }
}
