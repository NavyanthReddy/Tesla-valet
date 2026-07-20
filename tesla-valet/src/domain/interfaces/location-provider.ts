import { ParkingLocation } from "../entities";

export interface LocationProvider {
    getCurrentLocation(): Promise<ParkingLocation>;
}