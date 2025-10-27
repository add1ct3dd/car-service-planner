import React from 'react';
import {
    Box,
    Paper,
    Typography,
    Button,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    IconButton,
    Divider,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { Garage, Vehicle } from '../types';
import { DataManagement } from './DataManagement';
import { ServiceComponentsEditor } from './ServiceComponentsEditor';
import { DEFAULT_SERVICE_COMPONENTS } from '../constants/serviceComponents';

interface SettingsProps {
    garage: Garage;
    onImport: (data: Garage) => void;
    onDeleteVehicle: (vehicleId: string) => void;
    onUpdateVehicle: (vehicle: Vehicle) => void;
}

export const Settings: React.FC<SettingsProps> = ({
    garage,
    onImport,
    onDeleteVehicle,
    onUpdateVehicle,
}) => {
    return (
        <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
                Data Management
            </Typography>
            <Paper sx={{ p: 2, mb: 4 }}>
                <Typography variant="body2" color="text.secondary" paragraph>
                    Export your garage data for backup or transfer to another device.
                    Import previously exported data to restore your garage configuration.
                </Typography>
                <DataManagement
                    garage={garage}
                    onImport={onImport}
                />
            </Paper>

            <Typography variant="h6" gutterBottom>
                Registered Vehicles
            </Typography>
            <Paper>
                <List>
                    {garage.vehicles.map((vehicle: Vehicle, index: number) => (
                        <React.Fragment key={vehicle.id}>
                            {index > 0 && <Divider />}
                            <ListItem>
                                <ListItemText
                                    primary={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                                    secondary={`Registration: ${vehicle.registrationNumber}`}
                                />
                                <ListItemSecondaryAction>
                                    <IconButton
                                        edge="end"
                                        aria-label="delete"
                                        onClick={() => onDeleteVehicle(vehicle.id)}
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                </ListItemSecondaryAction>
                            </ListItem>
                        </React.Fragment>
                    ))}
                    {garage.vehicles.length === 0 && (
                        <ListItem>
                            <ListItemText
                                primary="No vehicles registered"
                                secondary="Add a vehicle in the Vehicles tab"
                            />
                        </ListItem>
                    )}
                </List>
            </Paper>

            {garage.vehicles.map((vehicle) => (
                <Box key={vehicle.id} sx={{ mt: 4 }}>
                    <Typography variant="h6" gutterBottom>
                        Service Components for {vehicle.year} {vehicle.make} {vehicle.model}
                    </Typography>
                    <Paper sx={{ p: 2 }}>
                        <ServiceComponentsEditor
                            components={vehicle.serviceComponents || [...DEFAULT_SERVICE_COMPONENTS]}
                            onSave={(components) => {
                                onUpdateVehicle({
                                    ...vehicle,
                                    serviceComponents: components
                                });
                            }}
                        />
                    </Paper>
                </Box>
            ))}
        </Box>
    );
};