import React, { useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    IconButton,
    Typography,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import { ServiceProvider } from '../types';
import { ServiceProviderForm } from './ServiceProvider';

interface ServiceProvidersProps {
    providers: ServiceProvider[];
    onProviderAdd: (provider: Omit<ServiceProvider, 'id'>) => void;
    onProviderDelete: (id: string) => void;
    onProviderUpdate: (provider: ServiceProvider) => void;
}

export const ServiceProviders: React.FC<ServiceProvidersProps> = ({
    providers = [],
    onProviderAdd,
    onProviderDelete,
    onProviderUpdate,
}) => {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProvider, setEditingProvider] = useState<ServiceProvider | null>(null);
    const [formData, setFormData] = useState<ServiceProvider>({
        id: '',
        name: '',
        address: '',
        telephone: ''
    });

    const handleOpenDialog = (provider?: ServiceProvider) => {
        if (provider) {
            setEditingProvider(provider);
            setFormData({...provider});
        } else {
            setEditingProvider(null);
            setFormData({ id: '', name: '', address: '', telephone: '' });
        }
        setIsFormOpen(true);
    };

    const handleFormChange = (data: ServiceProvider) => {
        setFormData(data);
    };

    const handleSubmit = () => {
        if (formData.name.trim()) {
            if (editingProvider) {
                // For editing, pass the complete provider data including the ID
                onProviderUpdate(formData);
            } else {
                // For adding, exclude the ID
                const { id, ...newData } = formData;
                onProviderAdd(newData);
            }
            setFormData({ id: '', name: '', address: '', telephone: '' });
            setEditingProvider(null);
            setIsFormOpen(false);
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5">Service Providers</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Add Provider
                </Button>
            </Box>

            <List>
                {providers.map((provider) => (
                    <ListItem
                        key={provider.id}
                        sx={{
                            bgcolor: 'background.paper',
                            mb: 1,
                            borderRadius: 1,
                        }}
                    >
                        <ListItemText
                            primary={provider.name}
                            secondary={
                                <>
                                    <Typography component="span" variant="body2" display="block">
                                        {provider.address}
                                    </Typography>
                                    <Typography component="span" variant="body2">
                                        {provider.telephone}
                                    </Typography>
                                </>
                            }
                        />
                        <ListItemSecondaryAction>
                            <IconButton
                                edge="end"
                                aria-label="edit"
                                onClick={() => handleOpenDialog(provider)}
                                sx={{ mr: 1 }}
                            >
                                <EditIcon />
                            </IconButton>
                            <IconButton
                                edge="end"
                                aria-label="delete"
                                onClick={() => onProviderDelete(provider.id)}
                            >
                                <DeleteIcon />
                            </IconButton>
                        </ListItemSecondaryAction>
                    </ListItem>
                ))}
            </List>

            <Dialog
                open={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <Box sx={{ p: 2 }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                        {editingProvider ? 'Edit Service Provider' : 'Add Service Provider'}
                    </Typography>
                    <ServiceProviderForm
                        serviceProvider={formData}
                        onChange={handleFormChange}
                    />
                    <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                        <Button onClick={() => setIsFormOpen(false)}>Cancel</Button>
                        <Button variant="contained" onClick={handleSubmit}>Save</Button>
                    </Box>
                </Box>
            </Dialog>
        </Box>
    );
};