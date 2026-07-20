import {ValetEvent} from "../entities";

export interface EventRepository {
    getAll(): Promise<ValetEvent[]>;
    getById(id: string): Promise<ValetEvent | null>;
    getActiveByCarId(carId: string): Promise<ValetEvent | null>;
    getByEmployee(employeeId: string): Promise<ValetEvent[]>;
    save(event: ValetEvent): Promise<void>;
    update(event: ValetEvent): Promise<void>;
}