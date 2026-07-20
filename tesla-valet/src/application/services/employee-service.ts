import type { Employee } from "../../domain/entities";
import type { EmployeeRepository, RepositoryFactory } from "../../domain/interfaces";

export class EmployeeService {
    constructor(
        private readonly repositoryFactory: RepositoryFactory,
        private readonly employeeRepository: EmployeeRepository = repositoryFactory.employeeRepository,
    ) {}

    public async getAllEmployees(): Promise<Employee[]> {
        return this.employeeRepository.getAll();
    }

    public async getEmployeeById(id: string): Promise<Employee | null> {
        return this.employeeRepository.getById(id);
    }

    public async createEmployee(employee: Employee): Promise<void> {
        await this.employeeRepository.save(employee);
    }

    public async updateEmployee(employee: Employee): Promise<void> {
        await this.employeeRepository.update(employee);
    }
}
