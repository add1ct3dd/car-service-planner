export type ServiceStatus = 'overdue' | 'upcoming' | 'ok';

export interface UpcomingService {
    componentId: string;
    componentName: string;
    dueDate?: Date;
    dueMileage?: number;
    status: ServiceStatus;
    interval: {
        months?: number;
        miles?: number;
    };
    lastServiceDate?: Date;
    lastServiceMileage?: number;
}

export interface ServiceComponent {
    id: string;
    name: string;
    completed: boolean;
    dueDate?: Date;
    lastServiceDate?: Date;
    lastServiceMileage?: number;
    nextServiceDate?: Date;
    nextServiceMileage?: number;
    interval?: {
        months?: number;
        miles?: number;
    };
}

export interface ServicePreset {
    id: string;
    name: string;
    type: 'major' | 'minor' | 'custom';
    components: Array<{
        name: string;
        interval?: {
            months?: number;
            miles?: number;
        };
    }>;
}

export interface ServiceProvider {
    name: string;
    address: string;
    telephone: string;
}

export interface ServiceItem {
    id: string;
    date: Date;
    mileage: number;
    type: 'major' | 'minor' | 'custom';
    description: string;
    components: ServiceComponent[];
    notes?: string;
    isPlanned: boolean;
    serviceProvider?: ServiceProvider;
}

export interface ServiceComponentConfig {
    name: string;
    interval: {
        months?: number;
        miles?: number;
    };
}

export interface Vehicle {
    id: string;
    make: string;
    model: string;
    year: number;
    registrationNumber: string;
    mileage: number;
    serviceHistory: ServiceItem[];
    serviceComponents: ServiceComponentConfig[];
}

export interface ServiceProvider {
    id: string;
    name: string;
    address: string;
    telephone: string;
}

export interface Garage {
    vehicles: Vehicle[];
    selectedVehicleId: string | null;
    servicePresets: ServicePreset[];
    serviceProviders: ServiceProvider[];
}