import type { EventStatus } from "../../domain/entities";
import type { Car, Employee, ValetEvent } from "../../domain/entities";

export interface CreateCarDto extends Omit<Car, "id"> {}

export interface CreateEmployeeDto extends Omit<Employee, "id"> {}

export interface CreateEventDto extends Omit<ValetEvent, "id" | "createdAt" | "updatedAt"> {
    createdAt?: string;
    updatedAt?: string;
}

export interface EventStatusUpdateDto {
    status: EventStatus;
}
