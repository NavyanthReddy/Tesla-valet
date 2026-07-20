import { EventStatus } from "../../domain/entities";
import type { ValetEvent } from "../../domain/entities";
import type { EventRepository, RepositoryFactory } from "../../domain/interfaces";

export class EventService {
    constructor(
        private readonly repositoryFactory: RepositoryFactory,
        private readonly eventRepository: EventRepository = repositoryFactory.eventRepository,
    ) {}

    public async getAllEvents(): Promise<ValetEvent[]> {
        return this.eventRepository.getAll();
    }

    public async getEventById(id: string): Promise<ValetEvent | null> {
        return this.eventRepository.getById(id);
    }

    public async getEventsByEmployee(employeeId: string): Promise<ValetEvent[]> {
        return this.eventRepository.getByEmployee(employeeId);
    }

    public async createEvent(event: ValetEvent): Promise<void> {
        await this.eventRepository.save(event);
    }

    public async updateEventStatus(id: string, status: EventStatus): Promise<ValetEvent | null> {
        const event = await this.eventRepository.getById(id);
        if (!event) {
            return null;
        }

        const updatedEvent: ValetEvent = {
            ...event,
            status,
            updatedAt: new Date().toISOString(),
        };

        await this.eventRepository.update(updatedEvent);
        return updatedEvent;
    }
}
