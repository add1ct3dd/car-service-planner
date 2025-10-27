import React from 'react';
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    TextField,
    Button
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { ServiceComponentConfig } from '../types';

interface ServiceComponentsEditorProps {
    components: ServiceComponentConfig[];
    onSave: (components: ServiceComponentConfig[]) => void;
}

export const ServiceComponentsEditor: React.FC<ServiceComponentsEditorProps> = ({
    components,
    onSave
}) => {
    const [editing, setEditing] = React.useState<ServiceComponentConfig[]>(components);
    const [isEditing, setIsEditing] = React.useState<number | null>(null);

    const handleSave = () => {
        onSave(editing.filter(component => component.name.trim() !== ''));
    };

    const handleAdd = () => {
        setEditing([...editing, { name: '', interval: { months: undefined, miles: undefined } }]);
        setIsEditing(editing.length);
    };

    const handleDelete = (index: number) => {
        setEditing(editing.filter((_, i) => i !== index));
    };

    const handleChange = (index: number, field: keyof ServiceComponentConfig | 'months' | 'miles', value: any) => {
        setEditing(prev => prev.map((component, i) => {
            if (i === index) {
                if (field === 'name') {
                    return { ...component, name: value };
                } else if (field === 'months' || field === 'miles') {
                    return {
                        ...component,
                        interval: {
                            ...component.interval,
                            [field]: value === '' ? undefined : parseInt(value)
                        }
                    };
                }
            }
            return component;
        }));
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Service Components</Typography>
                <Button variant="contained" onClick={handleAdd}>
                    Add Component
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Component Name</TableCell>
                            <TableCell>Months Interval</TableCell>
                            <TableCell>Miles Interval</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {editing.map((component, index) => (
                            <TableRow key={index}>
                                <TableCell>
                                    <TextField
                                        fullWidth
                                        value={component.name}
                                        onChange={(e) => handleChange(index, 'name', e.target.value)}
                                        variant="standard"
                                    />
                                </TableCell>
                                <TableCell>
                                    <TextField
                                        type="number"
                                        value={component.interval.months || ''}
                                        onChange={(e) => handleChange(index, 'months', e.target.value)}
                                        variant="standard"
                                    />
                                </TableCell>
                                <TableCell>
                                    <TextField
                                        type="number"
                                        value={component.interval.miles || ''}
                                        onChange={(e) => handleChange(index, 'miles', e.target.value)}
                                        variant="standard"
                                    />
                                </TableCell>
                                <TableCell>
                                    <IconButton onClick={() => handleDelete(index)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="contained" onClick={handleSave}>
                    Save Changes
                </Button>
            </Box>
        </Box>
    );
};