import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
    Typography,
    Checkbox,
    FormControlLabel,
    Chip,
} from '@mui/material';
import { ServiceItem, ServiceComponent, ServiceProvider } from '../types';

interface ServiceFormProps {
    onSubmit: (data: Partial<ServiceItem>) => void;
    initialData?: Partial<ServiceItem>;
    presetComponents?: Array<{ name: string; interval?: { months?: number; miles?: number } }>;
    existingProviders: ServiceProvider[];
}

const DEFAULT_COMPONENTS = [
    { name: 'Engine Oil', interval: { months: 12, miles: 10000 } },
    { name: 'Oil Filter', interval: { months: 12, miles: 10000 } },
    { name: 'Air Filter', interval: { months: 24, miles: 20000 } },
    { name: 'Cabin Filter', interval: { months: 24, miles: 20000 } },
    { name: 'Spark Plugs', interval: { months: 48, miles: 40000 } },
    { name: 'Brake Fluid', interval: { months: 24, miles: 20000 } },
    { name: 'Coolant', interval: { months: 48, miles: 40000 } },
    { name: 'Transmission Fluid', interval: { months: 60, miles: 50000 } },
];

export const ServiceForm: React.FC<ServiceFormProps> = ({ 
    onSubmit, 
    initialData, 
    presetComponents, 
    existingProviders = [] 
}) => {
    const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<Partial<ServiceItem>>({
        defaultValues: initialData || {
            type: 'minor' as 'minor' | 'major' | 'custom',
            components: [],
            isPlanned: false,
        },
        mode: 'onBlur',
    });

    const selectedComponents = watch('components') || [];

    const handleComponentToggle = (component: { name: string; interval?: { months?: number; miles?: number } }) => {
        const currentComponents = selectedComponents as ServiceComponent[];
        const exists = currentComponents.some(c => c.name === component.name);

        if (exists) {
            setValue('components', currentComponents.filter(c => c.name !== component.name));
        } else {
            const newComponent: ServiceComponent = {
                id: `comp-${Date.now()}-${component.name}`,
                name: component.name,
                completed: false,
                interval: component.interval,
            };
            setValue('components', [...currentComponents, newComponent]);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 600 }}>
                <Controller
                    name="serviceProvider"
                    control={control}
                    rules={{ required: 'Service provider is required' }}
                    defaultValue={{ id: '', name: '', address: '', telephone: '' }}
                    render={({ field: { value, onChange } }) => (
                        <FormControl fullWidth error={!!errors.serviceProvider}>
                            <InputLabel>Service Provider</InputLabel>
                            <Select
                                value={value?.id || ''}
                                label="Service Provider"
                                onChange={(e) => {
                                    const providerId = e.target.value as string;
                                    const provider = existingProviders.find(p => p.id === providerId);
                                    onChange(provider || { id: '', name: '', address: '', telephone: '' });
                                }}
                            >
                                <MenuItem value="">
                                    <em>Select a provider</em>
                                </MenuItem>
                                {existingProviders.map((provider) => (
                                    <MenuItem 
                                        key={provider.id} 
                                        value={provider.id}
                                        sx={{ 
                                            whiteSpace: 'normal',
                                            wordWrap: 'break-word'
                                        }}
                                    >
                                        {provider.name}
                                    </MenuItem>
                                ))}
                            </Select>
                            {errors.serviceProvider && (
                                <Typography color="error" variant="caption" sx={{ mt: 0.5, ml: 2 }}>
                                    {errors.serviceProvider.message}
                                </Typography>
                            )}
                        </FormControl>
                    )}
                />

                <Controller
                    name="date"
                    control={control}
                    rules={{ 
                        required: 'Service date is required',
                        validate: (value) => {
                            if (!value) return 'Service date is required';
                            const date = new Date(value);
                            if (isNaN(date.getTime())) return 'Invalid date';
                            return true;
                        }
                    }}
                    render={({ field }) => {
                        const formattedDate = field.value instanceof Date 
                            ? field.value.toISOString().split('T')[0]
                            : field.value
                                ? new Date(field.value).toISOString().split('T')[0]
                                : '';

                        return (
                            <TextField
                                {...field}
                                value={formattedDate}
                                type="date"
                                label="Service Date"
                                InputLabelProps={{ shrink: true }}
                                error={!!errors.date}
                                helperText={errors.date?.message}
                                required
                            />
                        );
                    }}
                />

                <Controller
                    name="mileage"
                    control={control}
                    rules={{
                        required: 'Mileage is required',
                        min: {
                            value: 0,
                            message: 'Mileage must be a positive number'
                        }
                    }}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            type="number"
                            label="Mileage"
                            InputLabelProps={{ shrink: true }}
                            error={!!errors.mileage}
                            helperText={errors.mileage?.message}
                            required
                        />
                    )}
                />

                <Controller
                    name="type"
                    control={control}
                    rules={{ required: 'Service type is required' }}
                    render={({ field }) => (
                        <FormControl error={!!errors.type} required>
                            <InputLabel>Service Type</InputLabel>
                            <Select {...field} label="Service Type">
                                <MenuItem value="minor">Minor Service</MenuItem>
                                <MenuItem value="major">Major Service</MenuItem>
                                <MenuItem value="custom">Custom Maintenance</MenuItem>
                            </Select>
                            {errors.type && (
                                <Typography color="error" variant="caption" sx={{ mt: 0.5, ml: 2 }}>
                                    {errors.type.message}
                                </Typography>
                            )}
                        </FormControl>
                    )}
                />

                <Box>
                    <Typography variant="subtitle1" gutterBottom>
                        Service Components
                    </Typography>
                    <Controller
                        name="components"
                        control={control}
                        rules={{ 
                            validate: (value) => 
                                (value && value.length > 0) || 'At least one component must be selected' 
                        }}
                        render={({ field }) => (
                            <>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                    {(presetComponents || DEFAULT_COMPONENTS).map((component) => (
                                        <Chip
                                            key={component.name}
                                            label={component.name}
                                            onClick={() => handleComponentToggle(component)}
                                            color={selectedComponents.some(c => c.name === component.name) ? 'primary' : 'default'}
                                            variant={selectedComponents.some(c => c.name === component.name) ? 'filled' : 'outlined'}
                                        />
                                    ))}
                                </Box>
                                {errors.components && (
                                    <Typography color="error" variant="caption" sx={{ mt: 0.5, display: 'block' }}>
                                        {errors.components.message}
                                    </Typography>
                                )}
                            </>
                        )}
                    />
                </Box>

                <Controller
                    name="description"
                    control={control}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            label="Description"
                            multiline
                            rows={3}
                        />
                    )}
                />

                <Controller
                    name="notes"
                    control={control}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            label="Additional Notes"
                            multiline
                            rows={2}
                        />
                    )}
                />

                <Controller
                    name="isPlanned"
                    control={control}
                    render={({ field }) => (
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={field.value}
                                    onChange={field.onChange}
                                />
                            }
                            label="Planned Service"
                        />
                    )}
                />

                <Box>
                    <Typography variant="subtitle2" gutterBottom>
                        Selected Components:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {selectedComponents.map((component: ServiceComponent) => (
                            <Chip
                                key={component.id}
                                label={component.name}
                                onDelete={() => handleComponentToggle({ name: component.name })}
                                color="primary"
                            />
                        ))}
                    </Box>
                </Box>

                <Button type="submit" variant="contained" color="primary" sx={{ mt: 2 }}>
                    {initialData ? 'Update Service' : 'Add Service'}
                </Button>
            </Box>
        </form>
    );
};