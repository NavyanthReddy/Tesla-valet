import type { RepositoryFactory } from "../../domain/interfaces/repository-factory";
import { InMemoryCarRepository } from "../repositories/in-memory-car-repository";
import { InMemoryEmployeeRepository } from "../repositories/in-memory-employee-repository";
import { InMemoryEventRepository } from "../repositories/in-memory-event-repository";

export class InMemoryRepositoryFactory implements RepositoryFactory {
    public readonly carRepository = new InMemoryCarRepository();
    public readonly employeeRepository = new InMemoryEmployeeRepository();
    public readonly eventRepository = new InMemoryEventRepository();
}
