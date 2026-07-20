import type { Employee } from "../../domain/entities";
import type { EmployeeRepository } from "../../domain/interfaces";
import { InMemoryStore } from "../storage/in-memory-store";

export class InMemoryEmployeeRepository implements EmployeeRepository {
    constructor(private readonly store: InMemoryStore<Employee> = new InMemoryStore<Employee>()) {}

    public async getAll(): Promise<Employee[]> {
        return this.store.getAll();
    }

    public async getById(id: string): Promise<Employee | null> {
        return this.store.getById(id);
    }

    public async save(employee: Employee): Promise<void> {
        this.store.save(employee);
    }

    public async update(employee: Employee): Promise<void> {
        this.store.update(employee);
    }
}
