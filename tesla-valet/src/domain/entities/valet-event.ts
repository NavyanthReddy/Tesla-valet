import { EventStatus } from "./event-status";
import type { ParkingLocation } from "./parkint-location";

export interface ValetEvent {
    id: string;
    carId: string;
    employeeId: string;
    status: EventStatus;
    claimedBy?: string;
    returnClaimedBy?: string;
    parkingLocation?: ParkingLocation;
    createdAt: string;
    updatedAt: string;
    completedAt?: string;
}