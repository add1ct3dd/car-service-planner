import React, { useState, useMemo } from 'react';
import {
    Container,
    Box,
    Typography,
    AppBar,
    Toolbar,
    Button,
    Dialog,
    IconButton,
    Divider,
    Tabs,
    Tab,
    ThemeProvider,
    CssBaseline,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import SettingsIcon from '@mui/icons-material/Settings';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { ServiceForm } from './components/ServiceForm';
import { ServiceHistory } from './components/ServiceHistory';
import { ServiceSchedule } from './components/ServiceSchedule';
import { ServiceHistoryExport } from './components/ServiceHistoryExport';
import { ServiceProviders } from './components/ServiceProviders';
import { ServiceItem, Vehicle, Garage, ServicePreset, ServiceProvider } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { VehicleSelector } from './components/VehicleSelector';
import { ServicePresets } from './components/ServicePresets';
import { Settings } from './components/Settings';
import { getTheme } from './theme';
import { DEFAULT_SERVICE_COMPONENTS } from './constants/serviceComponents';

// Initial garage data
const initialGarage: Garage = {
    vehicles: [],
    selectedVehicleId: null,
    serviceProviders: [],
    servicePresets: [
        {
            id: 'preset-1',
            name: 'Basic Service',
            type: 'minor',
            components: [
                { name: 'Engine Oil', interval: { months: 12, miles: 10000 } },
                { name: 'Oil Filter', interval: { months: 12, miles: 10000 } },
            ],
        },
        {
            id: 'preset-2',
            name: 'Full Service',
            type: 'major',
            components: [
                { name: 'Engine Oil', interval: { months: 12, miles: 10000 } },
                { name: 'Oil Filter', interval: { months: 12, miles: 10000 } },
                { name: 'Air Filter', interval: { months: 24, miles: 20000 } },
                { name: 'Cabin Filter', interval: { months: 24, miles: 20000 } },
                { name: 'Spark Plugs', interval: { months: 48, miles: 40000 } },
            ],
        },
    ],
};

function App() {
    const [garage, setGarage] = useLocalStorage<Garage>('car-service-planner-garage', initialGarage);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
    const [themeMode, setThemeMode] = useLocalStorage<'light' | 'dark'>('car-service-planner-theme', 'dark');
    const [currentTab, setCurrentTab] = useState(0);
    
    const theme = useMemo(() => getTheme(themeMode), [themeMode]);

    // Sync providers from service history with the providers list
    const syncServiceProviders = useMemo(() => {
        const allProviders = new Map<string, ServiceProvider>();
        
        // Add existing providers from the providers list
        (garage.serviceProviders || []).forEach(provider => {
            if (provider.id) {
                allProviders.set(provider.id, provider);
            }
        });

        // Add providers from service history
        garage.vehicles.forEach(vehicle => {
            vehicle.serviceHistory.forEach(service => {
                if (service.serviceProvider?.id && service.serviceProvider.name) {
                    // If this provider isn't in our list yet, add it
                    if (!allProviders.has(service.serviceProvider.id)) {
                        allProviders.set(service.serviceProvider.id, service.serviceProvider);
                    }
                }
            });
        });

        // Update garage if we found new providers
        const providersArray = Array.from(allProviders.values());
        if (providersArray.length !== (garage.serviceProviders || []).length) {
            setGarage(prev => ({
                ...prev,
                serviceProviders: providersArray
            }));
        }

        return providersArray;
    }, [garage.vehicles, garage.serviceProviders]);
    const currentVehicle = garage.vehicles.find(v => v.id === garage.selectedVehicleId);

    const defaultServiceComponents = [
        { name: 'Engine Oil', interval: { months: 12, miles: 10000 } },
        { name: 'Oil Filter', interval: { months: 12, miles: 10000 } },
        { name: 'Air Filter', interval: { months: 24, miles: 20000 } },
        { name: 'Cabin Filter', interval: { months: 24, miles: 20000 } },
        { name: 'Spark Plugs', interval: { months: 48, miles: 40000 } },
        { name: 'Brake Fluid', interval: { months: 24, miles: 20000 } },
        { name: 'Coolant', interval: { months: 48, miles: 40000 } },
        { name: 'Transmission Fluid', interval: { months: 60, miles: 50000 } },
    ];

    const handleAddVehicle = (vehicleData: Omit<Vehicle, 'id' | 'serviceHistory' | 'serviceComponents'>) => {
        const newVehicle: Vehicle = {
            ...vehicleData,
            id: `vehicle-${Date.now()}`,
            serviceHistory: [],
            serviceComponents: [...DEFAULT_SERVICE_COMPONENTS],
        };
        setGarage(prev => ({
            ...prev,
            vehicles: [...prev.vehicles, newVehicle],
            selectedVehicleId: newVehicle.id,
        }));
    };

    const handleDeleteVehicle = (vehicleId: string) => {
        setGarage(prev => ({
            ...prev,
            vehicles: prev.vehicles.filter(v => v.id !== vehicleId),
            selectedVehicleId: prev.selectedVehicleId === vehicleId ? null : prev.selectedVehicleId,
        }));
    };

    const handleAddPreset = (presetData: Omit<ServicePreset, 'id'>) => {
        const newPreset: ServicePreset = {
            ...presetData,
            id: `preset-${Date.now()}`,
        };
        setGarage(prev => ({
            ...prev,
            servicePresets: [...prev.servicePresets, newPreset],
        }));
    };

    const handleDeletePreset = (presetId: string) => {
        setGarage(prev => ({
            ...prev,
            servicePresets: prev.servicePresets.filter(p => p.id !== presetId),
        }));
    };

    const handleAddService = (data: Partial<ServiceItem>) => {
        if (!currentVehicle) return;

        // If there's a service provider, only store its ID
        let serviceData = { ...data };
        if (serviceData.serviceProvider) {
            const providerId = serviceData.serviceProvider.id;
            serviceData.serviceProvider = { id: providerId } as ServiceProvider;
        }

        const newService: ServiceItem = {
            ...serviceData,
            id: Date.now().toString(),
            date: new Date(data.date!),
            mileage: data.mileage || 0,
            components: data.components || [],
            type: data.type || 'minor' as 'minor' | 'major' | 'custom',
            description: data.description || '',
            isPlanned: data.isPlanned || false,
        };

        setGarage(prev => ({
            ...prev,
            vehicles: prev.vehicles.map(vehicle =>
                vehicle.id === currentVehicle.id
                    ? {
                        ...vehicle,
                        serviceHistory: [...vehicle.serviceHistory, newService],
                    }
                    : vehicle
            ),
        }));
        setIsFormOpen(false);
    };

    const handleServiceClick = (service: ServiceItem) => {
        setSelectedService(service);
        setIsFormOpen(true);
    };

    const handleUpdateService = (data: Partial<ServiceItem>) => {
        if (!selectedService || !currentVehicle) return;

        // If there's a service provider, only store its ID
        let serviceData = { ...data };
        if (serviceData.serviceProvider) {
            const providerId = serviceData.serviceProvider.id;
            serviceData.serviceProvider = { id: providerId } as ServiceProvider;
        }

        setGarage(prev => ({
            ...prev,
            vehicles: prev.vehicles.map(vehicle =>
                vehicle.id === currentVehicle.id
                    ? {
                        ...vehicle,
                        serviceHistory: vehicle.serviceHistory.map(service =>
                            service.id === selectedService.id
                                ? { ...service, ...serviceData }
                                : service
                        ),
                    }
                    : vehicle
            ),
        }));
        setIsFormOpen(false);
        setSelectedService(null);
    };

    const handlePresetSelect = (preset: ServicePreset) => {
        setSelectedService(null);
        setIsFormOpen(true);
        // The preset will be used as initial data in the ServiceForm
        // We'll update the ServiceForm component next
    };

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setCurrentTab(newValue);
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ 
                flexGrow: 1,
                bgcolor: 'background.default',
                minHeight: '100vh',
                color: 'text.primary'
            }}>
                <AppBar position="static" elevation={0}>
                    <Toolbar>
                        <Typography variant="h6" sx={{ flexGrow: 1 }}>
                            Car Service Planner
                        </Typography>
                        <IconButton
                            color="inherit"
                            onClick={() => setThemeMode(prev => prev === 'light' ? 'dark' : 'light')}
                            sx={{ mr: 2 }}
                        >
                            {themeMode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
                        </IconButton>
                        {currentVehicle && currentTab === 0 && (
                            <Button
                                color="inherit"
                                startIcon={<AddIcon />}
                                onClick={() => {
                                    setSelectedService(null);
                                    setIsFormOpen(true);
                                }}
                            >
                                Add Service
                            </Button>
                        )}
                    </Toolbar>
                    <Tabs
                        value={currentTab}
                        onChange={handleTabChange}
                        sx={{
                            '& .MuiTab-root': {
                                color: 'text.secondary',
                                '&.Mui-selected': {
                                    color: 'primary.main',
                                },
                            },
                        }}
                        variant="scrollable"
                        scrollButtons="auto"
                    >
                        <Tab label="Service History" />
                        <Tab label="Vehicles" />
                        <Tab label="Service Presets" />
                        <Tab label="Service Providers" />
                        <Tab label="Export" />
                        <Tab icon={<SettingsIcon />} aria-label="settings" />
                    </Tabs>
                </AppBar>

                <Container sx={{ mt: 4 }}>
                    {currentTab === 0 && (
                        <>
                            {currentVehicle ? (
                                <>
                            <Box sx={{ mb: 4 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <Typography variant="h4">
                                            {currentVehicle.year} {currentVehicle.make} {currentVehicle.model}
                                        </Typography>
                                        <Typography variant="subtitle1" color="text.secondary">
                                            Registration: {currentVehicle.registrationNumber}
                                        </Typography>
                                        <Typography variant="subtitle1" color="text.secondary">
                                            Current Mileage: {currentVehicle?.mileage?.toLocaleString() || 0} miles
                                        </Typography>
                                    </div>
                                    <Button
                                        variant="outlined"
                                        onClick={() => {
                                            const currentMileage = currentVehicle?.mileage || 0;
                                            const newMileage = window.prompt('Enter new mileage:', currentMileage.toString());
                                            if (newMileage !== null) {
                                                const mileageNum = parseInt(newMileage);
                                                if (!isNaN(mileageNum) && mileageNum >= currentMileage) {
                                                    setGarage(prev => ({
                                                        ...prev,
                                                        vehicles: prev.vehicles.map(v =>
                                                            v.id === currentVehicle.id
                                                                ? { ...v, mileage: mileageNum }
                                                                : v
                                                        )
                                                    }));
                                                } else {
                                                    alert('Please enter a valid mileage greater than or equal to the current mileage.');
                                                }
                                            }
                                        }}
                                    >
                                        Update Mileage
                                    </Button>
                                </Box>
                            </Box>                                    <ServiceSchedule 
                                        services={currentVehicle.serviceHistory} 
                                        currentMileage={currentVehicle.mileage || 0}
                                        onUpdateComponent={(componentId, updates) => {
                                            setGarage(prev => ({
                                                ...prev,
                                                vehicles: prev.vehicles.map(vehicle =>
                                                    vehicle.id === currentVehicle.id
                                                        ? {
                                                            ...vehicle,
                                                            serviceHistory: vehicle.serviceHistory.map(service => ({
                                                                ...service,
                                                                components: service.components.map(comp =>
                                                                    comp.id === componentId
                                                                        ? { ...comp, ...updates }
                                                                        : comp
                                                                )
                                                            }))
                                                        }
                                                        : vehicle
                                                )
                                            }));
                                        }}
                                    />
                                    <ServiceHistory 
                                        services={currentVehicle.serviceHistory}
                                        providers={syncServiceProviders}
                                        onServiceClick={handleServiceClick}
                                    />
                                </>
                            ) : (
                                <Typography variant="h6" sx={{ textAlign: 'center', mt: 4 }}>
                                    Please add a vehicle or select one from the Vehicles tab
                                </Typography>
                            )}
                        </>
                    )}

                    {currentTab === 1 && (
                        <VehicleSelector
                            vehicles={garage.vehicles}
                            selectedVehicleId={garage.selectedVehicleId}
                            onVehicleSelect={(id) => setGarage(prev => ({ ...prev, selectedVehicleId: id }))}
                            onVehicleAdd={handleAddVehicle}
                            onVehicleDelete={handleDeleteVehicle}
                            onVehicleUpdate={(updatedVehicle) => {
                                setGarage(prev => ({
                                    ...prev,
                                    vehicles: prev.vehicles.map(v =>
                                        v.id === updatedVehicle.id ? updatedVehicle : v
                                    )
                                }));
                            }}
                        />
                    )}

                    {currentTab === 2 && (
                        <ServicePresets
                            presets={garage.servicePresets}
                            onPresetSelect={handlePresetSelect}
                            onPresetAdd={handleAddPreset}
                            onPresetDelete={handleDeletePreset}
                        />
                    )}

                    {currentTab === 3 && (
                        <ServiceProviders
                            providers={syncServiceProviders}
                            onProviderAdd={(provider) => {
                                const newProvider = {
                                    ...provider,
                                    id: `provider-${Date.now()}`,
                                };
                                setGarage(prev => ({
                                    ...prev,
                                    serviceProviders: [...(prev.serviceProviders || []), newProvider],
                                }));
                            }}
                            onProviderUpdate={(updatedProvider) => {
                                setGarage(prev => ({
                                    ...prev,
                                    serviceProviders: (prev.serviceProviders || []).map(p =>
                                        p.id === updatedProvider.id ? updatedProvider : p
                                    ),
                                    // Also update the provider in all service history entries
                                    vehicles: prev.vehicles.map(vehicle => ({
                                        ...vehicle,
                                        serviceHistory: vehicle.serviceHistory.map(service => ({
                                            ...service,
                                            serviceProvider: service.serviceProvider?.id === updatedProvider.id 
                                                ? updatedProvider 
                                                : service.serviceProvider
                                        }))
                                    }))
                                }));
                            }}
                            onProviderDelete={(id) => {
                                // Check if provider is used in service history before allowing delete
                                const isUsed = garage.vehicles.some(vehicle =>
                                    vehicle.serviceHistory.some(service => 
                                        service.serviceProvider?.id === id
                                    )
                                );
                                
                                if (isUsed) {
                                    alert('This provider cannot be deleted as it is used in service history records.');
                                    return;
                                }

                                setGarage(prev => ({
                                    ...prev,
                                    serviceProviders: (prev.serviceProviders || []).filter(p => p.id !== id),
                                }));
                            }}
                        />
                    )}

                    {currentTab === 4 && currentVehicle && (
                        <ServiceHistoryExport vehicle={currentVehicle} />
                    )}

                    {currentTab === 5 && (
                        <Settings
                            garage={garage}
                            onImport={(importedData: Garage) => setGarage(importedData)}
                            onDeleteVehicle={handleDeleteVehicle}
                            onUpdateVehicle={(updatedVehicle) => {
                                setGarage(prev => ({
                                    ...prev,
                                    vehicles: prev.vehicles.map(v =>
                                        v.id === updatedVehicle.id ? updatedVehicle : v
                                    )
                                }));
                            }}
                        />
                    )}

                    <Dialog
                        open={isFormOpen}
                        onClose={() => {
                            setIsFormOpen(false);
                            setSelectedService(null);
                        }}
                        maxWidth="md"
                        fullWidth
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
                            <Typography variant="h6">
                                {selectedService ? 'Edit Service' : 'Add New Service'}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                {selectedService && (
                                    <IconButton
                                        onClick={() => {
                                            if (window.confirm('Are you sure you want to delete this service record?')) {
                                                setGarage(prev => ({
                                                    ...prev,
                                                    vehicles: prev.vehicles.map(vehicle =>
                                                        vehicle.id === currentVehicle?.id
                                                            ? {
                                                                ...vehicle,
                                                                serviceHistory: vehicle.serviceHistory.filter(
                                                                    service => service.id !== selectedService.id
                                                                )
                                                            }
                                                            : vehicle
                                                    )
                                                }));
                                                setIsFormOpen(false);
                                                setSelectedService(null);
                                            }
                                        }}
                                        color="error"
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                )}
                                <IconButton
                                    onClick={() => {
                                        setIsFormOpen(false);
                                        setSelectedService(null);
                                    }}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </Box>
                        </Box>
                        <Box sx={{ p: 2 }}>
                            <ServiceForm
                                onSubmit={selectedService ? handleUpdateService : handleAddService}
                                initialData={selectedService || undefined}
                                existingProviders={syncServiceProviders}
                            />
                        </Box>
                    </Dialog>
                </Container>
            </Box>
        </ThemeProvider>
    );
}

export default App;
