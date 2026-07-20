import { CarRepository } from "./car-repository";
import { EmployeeRepository } from "./employee-repository";
import { EventRepository } from "./event-repository";

export interface RepositoryFactory {
    carRepository: CarRepository;
    employeeRepository: EmployeeRepository;
    eventRepository: EventRepository;
}