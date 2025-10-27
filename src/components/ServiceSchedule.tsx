import React from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    Chip,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
} from '@mui/material';
import { format, addMonths, isBefore } from 'date-fns';
import { ServiceItem, ServiceComponent } from '../types';
import EditIcon from '@mui/icons-material/Edit';

interface ServiceScheduleProps {
    services: ServiceItem[];
    currentMileage: number;
    onUpdateComponent: (componentId: string, updates: Partial<ServiceComponent>) => void;
}

type ServiceStatus = 'overdue' | 'upcoming' | 'ok';

interface UpcomingService {
    componentId: string;
    componentName: string;
    dueDate: Date | undefined;
    dueMileage: number | undefined;
    status: ServiceStatus;
    interval: {
        months?: number;
        miles?: number;
    };
    lastServiceDate: Date | undefined;
    lastServiceMileage: number | undefined;
}

export const ServiceSchedule: React.FC<ServiceScheduleProps> = ({ 
    services,
    currentMileage,
    onUpdateComponent 
}) => {
    const [editComponent, setEditComponent] = React.useState<ServiceComponent | null>(null);
    const [editInterval, setEditInterval] = React.useState<{months?: string; miles?: string}>({});

    // Get all unique components from all services
    const allComponents = React.useMemo(() => {
        const componentsMap = new Map<string, ServiceComponent>();
        
        // Process services in chronological order
        [...services].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .forEach(service => {
                if (!service.isPlanned) {  // Only consider completed services
                    service.components.forEach(component => {
                        const existing = componentsMap.get(component.name);
                        if (!existing || new Date(service.date) > new Date(existing.lastServiceDate || 0)) {
                            componentsMap.set(component.name, {
                                ...component,
                                lastServiceDate: service.date,
                                lastServiceMileage: service.mileage,
                                interval: component.interval || existing?.interval
                            });
                        }
                    });
                }
            });
        return Array.from(componentsMap.values());
    }, [services]);

    // Calculate upcoming services
    const upcomingServices = React.useMemo(() => {
        const today = new Date();
        
        const services = allComponents.map(component => {
            const nextServiceDate = component.interval?.months && component.lastServiceDate
                ? addMonths(new Date(component.lastServiceDate), component.interval.months)
                : undefined;

            const nextServiceMileage = component.interval?.miles && component.lastServiceMileage
                ? component.lastServiceMileage + component.interval.miles
                : undefined;

            let status: ServiceStatus = 'ok';

            if (nextServiceDate && isBefore(nextServiceDate, today)) {
                status = 'overdue';
            } else if (nextServiceMileage && currentMileage >= nextServiceMileage) {
                status = 'overdue';
            } else if (
                (nextServiceDate && isBefore(addMonths(today, 2), nextServiceDate)) ||
                (nextServiceMileage && (nextServiceMileage - currentMileage) <= 1000)
            ) {
                status = 'upcoming';
            }

            const service: UpcomingService = {
                componentId: component.id,
                componentName: component.name,
                dueDate: nextServiceDate,
                dueMileage: nextServiceMileage,
                status,
                interval: component.interval || { months: undefined, miles: undefined },
                lastServiceDate: component.lastServiceDate,
                lastServiceMileage: component.lastServiceMileage
            };

            return service;
        });

        return services;
    }, [allComponents, currentMileage]);

    const handleSaveInterval = () => {
        if (editComponent) {
            onUpdateComponent(editComponent.id, {
                interval: {
                    months: editInterval.months ? parseInt(editInterval.months) : undefined,
                    miles: editInterval.miles ? parseInt(editInterval.miles) : undefined
                }
            });
            setEditComponent(null);
        }
    };

    const getStatusColor = (status: UpcomingService['status']) => {
        switch (status) {
            case 'overdue':
                return 'error';
            case 'upcoming':
                return 'warning';
            default:
                return 'success';
        }
    };

    return (
        <Box sx={{ mt: 4 }}>
            <Typography variant="h5" sx={{ mb: 2 }}>Service Schedule</Typography>
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Component</TableCell>
                            <TableCell>Last Service</TableCell>
                            <TableCell>Next Service</TableCell>
                            <TableCell>Interval</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {upcomingServices.map((service) => (
                            <TableRow key={service.componentId}>
                                <TableCell>{service.componentName}</TableCell>
                                <TableCell>
                                    {service.lastServiceDate && format(new Date(service.lastServiceDate), 'dd/MM/yyyy')}
                                    {typeof service.lastServiceMileage === 'number' && ` (${service.lastServiceMileage.toLocaleString()} miles)`}
                                </TableCell>
                                <TableCell>
                                    {service.dueDate && format(service.dueDate, 'dd/MM/yyyy')}
                                    {typeof service.dueMileage === 'number' && ` (${service.dueMileage.toLocaleString()} miles)`}
                                </TableCell>
                                <TableCell>
                                    {typeof service.interval?.months === 'number' && `${service.interval.months} months`}
                                    {typeof service.interval?.months === 'number' && typeof service.interval?.miles === 'number' && ' / '}
                                    {typeof service.interval?.miles === 'number' && `${service.interval.miles.toLocaleString()} miles`}
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={service.status.toUpperCase()}
                                        color={getStatusColor(service.status)}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Button
                                        startIcon={<EditIcon />}
                                        onClick={() => {
                                            const component = allComponents.find(c => c.id === service.componentId);
                                            if (component) {
                                                setEditComponent(component);
                                                setEditInterval({
                                                    months: component.interval?.months?.toString() || '',
                                                    miles: component.interval?.miles?.toString() || ''
                                                });
                                            }
                                        }}
                                    >
                                        Edit Interval
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={!!editComponent} onClose={() => setEditComponent(null)}>
                <DialogTitle>Edit Service Interval - {editComponent?.name}</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Months"
                            type="number"
                            value={editInterval.months || ''}
                            onChange={(e) => setEditInterval(prev => ({ ...prev, months: e.target.value }))}
                            fullWidth
                        />
                        <TextField
                            label="Miles"
                            type="number"
                            value={editInterval.miles || ''}
                            onChange={(e) => setEditInterval(prev => ({ ...prev, miles: e.target.value }))}
                            fullWidth
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditComponent(null)}>Cancel</Button>
                    <Button onClick={handleSaveInterval} variant="contained">Save</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};