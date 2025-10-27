import { ServiceComponentConfig } from '../types';

export const DEFAULT_SERVICE_COMPONENTS: ServiceComponentConfig[] = [
    { name: 'Engine Oil', interval: { months: 12, miles: 10000 } },
    { name: 'Oil Filter', interval: { months: 12, miles: 10000 } },
    { name: 'Air Filter', interval: { months: 24, miles: 20000 } },
    { name: 'Cabin Filter', interval: { months: 24, miles: 20000 } },
    { name: 'Spark Plugs', interval: { months: 48, miles: 40000 } },
    { name: 'Brake Fluid', interval: { months: 24, miles: 20000 } },
    { name: 'Coolant', interval: { months: 48, miles: 40000 } },
    { name: 'Transmission Fluid', interval: { months: 60, miles: 50000 } },
];