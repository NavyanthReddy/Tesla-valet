import {Employee} from "../entities";

export interface EmployeeRepository {
    getAll(): Promise<Employee[]>;
    getById(id: string): Promise<Employee | null>;
    save(employee: Employee): Promise<void>;
    update(employee: Employee): Promise<void>;
}