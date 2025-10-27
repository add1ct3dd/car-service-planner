import React, { useState, useEffect } from 'react';
import { Box, TextField } from '@mui/material';
import { ServiceProvider } from '../types';

interface ServiceProviderFormProps {
    serviceProvider?: ServiceProvider;
    onChange: (provider: ServiceProvider) => void;
}

export const ServiceProviderForm: React.FC<ServiceProviderFormProps> = ({
    serviceProvider = { id: '', name: '', address: '', telephone: '' },
    onChange,
}) => {
    const [localProvider, setLocalProvider] = useState(serviceProvider);

    useEffect(() => {
        setLocalProvider(serviceProvider);
    }, [serviceProvider]);

    const handleFieldChange = (field: keyof ServiceProvider) => (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const updatedValue = event.target.value;
        const updatedProvider = {
            ...localProvider,
            [field]: updatedValue
        };
        setLocalProvider(updatedProvider);
        onChange(updatedProvider);
    };

    return (
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
                fullWidth
                label="Service Provider Name"
                value={localProvider.name}
                onChange={handleFieldChange('name')}
                inputProps={{ maxLength: 100 }}
            />
            <TextField
                fullWidth
                label="Address"
                multiline
                rows={3}
                value={localProvider.address}
                onChange={handleFieldChange('address')}
                inputProps={{ maxLength: 500 }}
            />
            <TextField
                fullWidth
                label="Telephone"
                value={localProvider.telephone}
                onChange={handleFieldChange('telephone')}
                inputProps={{ maxLength: 20 }}
            />
        </Box>
    );
};