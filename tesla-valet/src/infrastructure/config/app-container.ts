import { CarService } from "../../application/services/car-service";
import { EmployeeService } from "../../application/services/employee-service";
import { EventService } from "../../application/services/event-service";
import { InMemoryRepositoryFactory } from "./repository-factory";

export class AppContainer {
    private readonly repositoryFactory = new InMemoryRepositoryFactory();

    public readonly carService = new CarService(this.repositoryFactory);
    public readonly employeeService = new EmployeeService(this.repositoryFactory);
    public readonly eventService = new EventService(this.repositoryFactory);
}
