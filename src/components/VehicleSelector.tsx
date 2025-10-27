import React, { useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    IconButton,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { Vehicle } from '../types';
import { DEFAULT_SERVICE_COMPONENTS } from '../constants/serviceComponents';

interface VehicleSelectorProps {
    vehicles: Vehicle[];
    selectedVehicleId: string | null;
    onVehicleSelect: (vehicleId: string) => void;
    onVehicleAdd: (vehicle: Omit<Vehicle, 'id' | 'serviceHistory'>) => void;
    onVehicleDelete: (vehicleId: string) => void;
    onVehicleUpdate: (vehicle: Vehicle) => void;
}

export const VehicleSelector: React.FC<VehicleSelectorProps> = ({
    vehicles,
    selectedVehicleId,
    onVehicleSelect,
    onVehicleAdd,
    onVehicleDelete,
    onVehicleUpdate,
}) => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState<null | Vehicle>(null);
    const [vehicleForm, setVehicleForm] = useState({
        make: '',
        model: '',
        year: new Date().getFullYear(),
        registrationNumber: '',
        mileage: 0,
        serviceComponents: [...DEFAULT_SERVICE_COMPONENTS]
    });

    const handleOpenDialog = (vehicle?: Vehicle) => {
        if (vehicle) {
            setEditingVehicle(vehicle);
            setVehicleForm({
                make: vehicle.make,
                model: vehicle.model,
                year: vehicle.year,
                registrationNumber: vehicle.registrationNumber,
                mileage: vehicle.mileage,
                serviceComponents: [...vehicle.serviceComponents]
            });
        } else {
            setEditingVehicle(null);
            setVehicleForm({
                make: '',
                model: '',
                year: new Date().getFullYear(),
                registrationNumber: '',
                mileage: 0,
                serviceComponents: [...DEFAULT_SERVICE_COMPONENTS]
            });
        }
        setIsDialogOpen(true);
    };

    const handleSubmit = () => {
        if (editingVehicle) {
            onVehicleUpdate({
                ...editingVehicle,
                ...vehicleForm
            });
        } else {
            onVehicleAdd(vehicleForm);
        }
        setIsDialogOpen(false);
    };

    return (
        <>
            <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <FormControl fullWidth sx={{ mr: 2 }}>
                        <InputLabel>Select Vehicle</InputLabel>
                        <Select
                            value={selectedVehicleId || ''}
                            onChange={(e) => onVehicleSelect(e.target.value as string)}
                            label="Select Vehicle"
                        >
                            {vehicles.map((vehicle) => (
                                <MenuItem key={vehicle.id} value={vehicle.id}>
                                    {vehicle.year} {vehicle.make} {vehicle.model} - {vehicle.registrationNumber}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenDialog()}
                    >
                        Add Vehicle
                    </Button>
                </Box>
                <List>
                    {vehicles.map((vehicle) => (
                        <ListItem key={vehicle.id}>
                            <ListItemText
                                primary={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                                secondary={`Registration: ${vehicle.registrationNumber} | Mileage: ${vehicle.mileage.toLocaleString()} miles`}
                            />
                            <ListItemSecondaryAction>
                                <IconButton
                                    edge="end"
                                    aria-label="edit"
                                    onClick={() => handleOpenDialog(vehicle)}
                                    sx={{ mr: 1 }}
                                >
                                    <EditIcon />
                                </IconButton>
                                <IconButton
                                    edge="end"
                                    aria-label="delete"
                                    onClick={() => onVehicleDelete(vehicle.id)}
                                >
                                    <DeleteIcon />
                                </IconButton>
                            </ListItemSecondaryAction>
                        </ListItem>
                    ))}
                </List>
            </Box>

            <Dialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)}>
                <DialogTitle>{editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 400, mt: 2 }}>
                        <TextField
                            label="Make"
                            value={vehicleForm.make}
                            onChange={(e) => setVehicleForm({ ...vehicleForm, make: e.target.value })}
                        />
                        <TextField
                            label="Model"
                            value={vehicleForm.model}
                            onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })}
                        />
                        <TextField
                            label="Year"
                            type="number"
                            value={vehicleForm.year}
                            onChange={(e) => setVehicleForm({ ...vehicleForm, year: parseInt(e.target.value) })}
                        />
                        <TextField
                            label="Registration Number"
                            value={vehicleForm.registrationNumber}
                            onChange={(e) => setVehicleForm({ ...vehicleForm, registrationNumber: e.target.value })}
                        />
                        <TextField
                            label="Current Mileage"
                            type="number"
                            value={vehicleForm.mileage}
                            onChange={(e) => setVehicleForm({ ...vehicleForm, mileage: parseInt(e.target.value) || 0 })}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        {editingVehicle ? 'Update Vehicle' : 'Add Vehicle'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};