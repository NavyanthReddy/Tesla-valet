import type { Car } from "../../domain/entities";
import type { CarRepository } from "../../domain/interfaces";
import { InMemoryStore } from "../storage/in-memory-store";

export class InMemoryCarRepository implements CarRepository {
    constructor(private readonly store: InMemoryStore<Car> = new InMemoryStore<Car>()) {}

    public async getAll(): Promise<Car[]> {
        return this.store.getAll();
    }

    public async getById(id: string): Promise<Car | null> {
        return this.store.getById(id);
    }

    public async getByEmployee(employeeId: string): Promise<Car[]> {
        return this.store.getAll().filter((car) => car.employeeId === employeeId);
    }

    public async save(car: Car): Promise<void> {
        this.store.save(car);
    }

    public async update(car: Car): Promise<void> {
        this.store.update(car);
    }
}
