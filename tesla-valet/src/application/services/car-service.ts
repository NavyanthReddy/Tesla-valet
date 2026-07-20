import { EventStatus } from "../../domain/entities";
import type { Car, ValetEvent } from "../../domain/entities";
import type { CarRepository, EventRepository, RepositoryFactory } from "../../domain/interfaces";

export class CarService {
    constructor(
        private readonly repositoryFactory: RepositoryFactory,
        private readonly carRepository: CarRepository = repositoryFactory.carRepository,
        private readonly eventRepository: EventRepository = repositoryFactory.eventRepository,
    ) {}

    public async getAllCars(): Promise<Car[]> {
        return this.carRepository.getAll();
    }

    public async getCarById(id: string): Promise<Car | null> {
        return this.carRepository.getById(id);
    }

    public async createCar(car: Car): Promise<void> {
        await this.carRepository.save(car);
    }

    public async assignCarToEmployee(carId: string, employeeId: string): Promise<void> {
        const car = await this.carRepository.getById(carId);
        if (!car) {
            throw new Error("Car not found");
        }

        const updatedCar: Car = { ...car, employeeId };
        await this.carRepository.update(updatedCar);
    }

    public async getActiveEvent(carId: string): Promise<ValetEvent | null> {
        return this.eventRepository.getActiveByCarId(carId);
    }

    public async createEvent(event: ValetEvent): Promise<void> {
        const activeEvent = await this.eventRepository.getActiveByCarId(event.carId);
        if (activeEvent && activeEvent.status !== EventStatus.Completed && activeEvent.status !== EventStatus.Cancelled) {
            throw new Error("An active valet event already exists for this car");
        }

        await this.eventRepository.save(event);
    }
}
