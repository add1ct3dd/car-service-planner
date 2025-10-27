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
    Chip,
    Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { ServicePreset } from '../types';

interface ServicePresetsProps {
    presets: ServicePreset[];
    onPresetSelect: (preset: ServicePreset) => void;
    onPresetAdd: (preset: Omit<ServicePreset, 'id'>) => void;
    onPresetDelete: (presetId: string) => void;
}

const DEFAULT_COMPONENTS = [
    { name: 'Engine Oil', interval: { months: 12, miles: 10000 } },
    { name: 'Oil Filter', interval: { months: 12, miles: 10000 } },
    { name: 'Air Filter', interval: { months: 24, miles: 20000 } },
    { name: 'Cabin Filter', interval: { months: 24, miles: 20000 } },
    { name: 'Spark Plugs', interval: { months: 72, miles: 60000 } },
    { name: 'Brake Fluid', interval: { months: 24, miles: 20000 } },
    { name: 'Coolant', interval: { months: 60, miles: 50000 } },
    { name: 'Transmission Fluid', interval: { months: 48, miles: 40000 } },
    { name: 'Brake Pads', interval: { months: 24, miles: 20000 } },
    { name: 'Timing Belt', interval: { months: 60, miles: 60000 } },
];

export const ServicePresets: React.FC<ServicePresetsProps> = ({
    presets,
    onPresetSelect,
    onPresetAdd,
    onPresetDelete,
}) => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedComponents, setSelectedComponents] = useState<string[]>([]);
    const [editingPreset, setEditingPreset] = useState<ServicePreset | null>(null);
    const [presetForm, setPresetForm] = useState({
        name: '',
        type: 'minor' as 'minor' | 'major' | 'custom',
        components: [] as Array<{ name: string; interval?: { months?: number; miles?: number } }>,
    });

    const handleOpenDialog = (preset?: ServicePreset) => {
        if (preset) {
            setEditingPreset(preset);
            setPresetForm({
                name: preset.name,
                type: preset.type,
                components: [...preset.components]
            });
            setSelectedComponents(preset.components.map(c => c.name));
        } else {
            setEditingPreset(null);
            setPresetForm({
                name: '',
                type: 'minor' as 'minor' | 'major' | 'custom',
                components: [],
            });
            setSelectedComponents([]);
        }
        setIsDialogOpen(true);
    };

    const handleSubmit = () => {
        const components = selectedComponents.map(componentName => {
            const defaultComponent = DEFAULT_COMPONENTS.find(c => c.name === componentName);
            return {
                name: componentName,
                interval: defaultComponent?.interval,
            };
        });

        if (editingPreset) {
            onPresetSelect({
                ...editingPreset,
                ...presetForm,
                components
            });
        } else {
            onPresetAdd({
                name: presetForm.name,
                type: presetForm.type,
                components,
            });
        }

        setPresetForm({
            name: '',
            type: 'minor' as 'minor' | 'major' | 'custom',
            components: [],
        });
        setSelectedComponents([]);
        setIsDialogOpen(false);
    };

    return (
        <>
            <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">Service Presets</Typography>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenDialog()}
                    >
                        Create Preset
                    </Button>
                </Box>
                <List>
                    {presets.map((preset) => (
                        <ListItem
                            key={preset.id}
                            sx={{ 
                                border: '1px solid rgba(0, 0, 0, 0.12)', 
                                borderRadius: 1,
                                mb: 1,
                                '&:hover': { bgcolor: 'action.hover' }
                            }}
                        >
                            <Box sx={{ width: '100%' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Typography variant="subtitle1">{preset.name}</Typography>
                                    <Chip 
                                        label={preset.type.toUpperCase()} 
                                        size="small"
                                        color={preset.type === 'major' ? 'primary' : 'default'}
                                    />
                                </Box>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                                    {preset.components.map((component, index) => (
                                        <Chip
                                            key={index}
                                            label={component.name}
                                            size="small"
                                            variant="outlined"
                                        />
                                    ))}
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                                    <Button
                                        size="small"
                                        onClick={() => onPresetSelect(preset)}
                                    >
                                        Use Preset
                                    </Button>
                                    <Button
                                        size="small"
                                        onClick={() => handleOpenDialog(preset)}
                                        sx={{ mr: 1 }}
                                    >
                                        Edit
                                    </Button>
                                    <IconButton
                                        size="small"
                                        onClick={() => onPresetDelete(preset.id)}
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                </Box>
                            </Box>
                        </ListItem>
                    ))}
                </List>
            </Box>

            <Dialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)}>
                <DialogTitle>{editingPreset ? 'Edit Service Preset' : 'Create Service Preset'}</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 400, mt: 2 }}>
                        <TextField
                            label="Preset Name"
                            value={presetForm.name}
                            onChange={(e) => setPresetForm({ ...presetForm, name: e.target.value })}
                        />
                        <FormControl>
                            <InputLabel>Type</InputLabel>
                            <Select
                                value={presetForm.type}
                                label="Type"
                                onChange={(e) => setPresetForm({ ...presetForm, type: e.target.value as 'minor' | 'major' | 'custom' })}
                            >
                                <MenuItem value="minor">Minor Service</MenuItem>
                                <MenuItem value="major">Major Service</MenuItem>
                                <MenuItem value="custom">Custom Service</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl>
                            <InputLabel>Components</InputLabel>
                            <Select
                                multiple
                                value={selectedComponents}
                                onChange={(e) => setSelectedComponents(typeof e.target.value === 'string' ? [e.target.value] : e.target.value)}
                                label="Components"
                                renderValue={(selected) => (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {selected.map((value) => (
                                            <Chip key={value} label={value} size="small" />
                                        ))}
                                    </Box>
                                )}
                            >
                                {DEFAULT_COMPONENTS.map((component) => (
                                    <MenuItem key={component.name} value={component.name}>
                                        {component.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        {editingPreset ? 'Update Preset' : 'Create Preset'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};