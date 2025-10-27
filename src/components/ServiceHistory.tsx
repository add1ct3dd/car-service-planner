import React from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Typography,
    Box,
    Chip,
} from '@mui/material';
import { format } from 'date-fns';
import { ServiceItem, ServiceProvider } from '../types';

interface ServiceHistoryProps {
    services: ServiceItem[];
    providers: ServiceProvider[];
    onServiceClick: (service: ServiceItem) => void;
}

export const ServiceHistory: React.FC<ServiceHistoryProps> = ({ services, providers, onServiceClick }) => {
    const getProviderName = (providerId?: string) => {
        if (!providerId) return '';
        const provider = providers.find(p => p.id === providerId);
        return provider?.name || '';
    };
    const sortedServices = [...services].sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return (
        <Box sx={{ mt: 4 }}>
            <Typography variant="h5" sx={{ mb: 2 }}>Service History</Typography>
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Mileage</TableCell>
                            <TableCell>Description</TableCell>
                            <TableCell>Components</TableCell>
                            <TableCell>Service Provider</TableCell>
                            <TableCell>Status</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {sortedServices.map((service) => (
                            <TableRow 
                                key={service.id}
                                onClick={() => onServiceClick(service)}
                                sx={{ cursor: 'pointer', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' } }}
                            >
                                <TableCell>
                                    {format(new Date(service.date), 'dd/MM/yyyy')}
                                </TableCell>
                                <TableCell>
                                    <Chip 
                                        label={service.type.charAt(0).toUpperCase() + service.type.slice(1)} 
                                        color={service.type === 'major' ? 'primary' : service.type === 'minor' ? 'secondary' : 'default'}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>{service.mileage.toLocaleString()}</TableCell>
                                <TableCell>{service.description}</TableCell>
                                <TableCell>
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {service.components.map((component) => (
                                            <Chip
                                                key={component.id}
                                                label={component.name}
                                                size="small"
                                                color={component.completed ? "success" : "default"}
                                                variant={component.completed ? "filled" : "outlined"}
                                            />
                                        ))}
                                    </Box>
                                </TableCell>
                                <TableCell>
                                    {getProviderName(service.serviceProvider?.id)}
                                </TableCell>
                                <TableCell>
                                    <Chip 
                                        label={service.isPlanned ? 'Planned' : 'Completed'} 
                                        color={service.isPlanned ? 'warning' : 'success'}
                                        size="small"
                                    />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};