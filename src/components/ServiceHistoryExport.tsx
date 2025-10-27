import React from 'react';
import {
    Box,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Typography,
} from '@mui/material';
import { format } from 'date-fns';
import { ServiceItem, Vehicle } from '../types';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import PrintIcon from '@mui/icons-material/Print';

interface ServiceHistoryExportProps {
    vehicle: Vehicle;
}

export const ServiceHistoryExport: React.FC<ServiceHistoryExportProps> = ({ vehicle }) => {
    const sortedServices = [...vehicle.serviceHistory].sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    const handleExportPDF = () => {
        // Create a new window for printing
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Please allow pop-ups to print service history');
            return;
        }

        // Get the print content
        const printContent = document.getElementById('service-history-print');
        if (printContent) {
            const styles = Array.from(document.styleSheets)
                .map(styleSheet => {
                    try {
                        return Array.from(styleSheet.cssRules)
                            .map(rule => rule.cssText)
                            .join('\n');
                    } catch (e) {
                        // Handling CORS issues with external stylesheets
                        return '';
                    }
                })
                .join('\n');

            // Write the content to the new window
            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                    <head>
                        <title>Service History - ${vehicle.year} ${vehicle.make} ${vehicle.model}</title>
                        <style>
                            ${styles}
                            @media print {
                                body { padding: 20px; }
                                table { width: 100%; border-collapse: collapse; }
                                th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
                            }
                        </style>
                    </head>
                    <body>
                        ${printContent.innerHTML}
                    </body>
                </html>
            `);

            // Close the document for writing
            printWindow.document.close();

            // Print and close the window after printing
            printWindow.onload = () => {
                printWindow.print();
                printWindow.onafterprint = () => {
                    printWindow.close();
                };
            };
        }
    };

    const handleExportCSV = () => {
        const headers = ['Date', 'Type', 'Mileage', 'Components', 'Description', 'Notes', 'Status'];
        const rows = sortedServices.map(service => [
            format(new Date(service.date), 'dd/MM/yyyy'),
            service.type,
            service.mileage.toString(),
            service.components.map(c => c.name).join(', '),
            service.description,
            service.notes || '',
            service.isPlanned ? 'Planned' : 'Completed'
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', `${vehicle.make}-${vehicle.model}-service-history.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <Box sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                    Service History Export
                </Typography>
                <Box>
                    <Button
                        startIcon={<FileDownloadIcon />}
                        onClick={handleExportCSV}
                        sx={{ mr: 1 }}
                    >
                        Export CSV
                    </Button>
                    <Button
                        startIcon={<PrintIcon />}
                        onClick={handleExportPDF}
                    >
                        Print / PDF
                    </Button>
                </Box>
            </Box>

            <div id="service-history-print">
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h5">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                    </Typography>
                    <Typography variant="subtitle1">
                        Registration: {vehicle.registrationNumber}
                    </Typography>
                </Box>

                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Date</TableCell>
                                <TableCell>Type</TableCell>
                                <TableCell>Mileage</TableCell>
                                <TableCell>Components</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Notes</TableCell>
                                <TableCell>Status</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {sortedServices.map((service: ServiceItem) => (
                                <TableRow key={service.id}>
                                    <TableCell>
                                        {format(new Date(service.date), 'dd/MM/yyyy')}
                                    </TableCell>
                                    <TableCell>{service.type}</TableCell>
                                    <TableCell>{service.mileage.toLocaleString()}</TableCell>
                                    <TableCell>
                                        {service.components.map(c => c.name).join(', ')}
                                    </TableCell>
                                    <TableCell>{service.description}</TableCell>
                                    <TableCell>{service.notes}</TableCell>
                                    <TableCell>
                                        {service.isPlanned ? 'Planned' : 'Completed'}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </div>
        </Box>
    );
};