import React from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material';
import { Garage } from '../types';

interface DataManagementProps {
    garage: Garage;
    onImport: (data: Garage) => void;
}

export const DataManagement: React.FC<DataManagementProps> = ({ garage, onImport }) => {
    const handleExport = () => {
        const dataStr = JSON.stringify(garage, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `car-service-planner-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importedData = JSON.parse(e.target?.result as string);
                    onImport(importedData);
                } catch (error) {
                    console.error('Error importing data:', error);
                    alert('Error importing data. Please check the file format.');
                }
            };
            reader.readAsText(file);
        }
    };

    return (
        <Box sx={{ mt: 2 }}>
            <Button
                variant="outlined"
                onClick={handleExport}
                sx={{ mr: 2 }}
            >
                Export Data
            </Button>
            <Button
                variant="outlined"
                component="label"
            >
                Import Data
                <input
                    type="file"
                    accept=".json"
                    hidden
                    onChange={handleImport}
                />
            </Button>
        </Box>
    );
};