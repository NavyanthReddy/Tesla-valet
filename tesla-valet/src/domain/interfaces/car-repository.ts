import {Car} from "../entities";

export interface CarRepository {
    getAll(): Promise<Car[]>;
    getById(id: string): Promise<Car | null>;
    getByEmployee(employeeId: string): Promise<Car[]>;
    save(car: Car): Promise<void>;
    update(car: Car): Promise<void>;
}