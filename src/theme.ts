import { createTheme } from '@mui/material';

const darkGrey = {
    main: '#1E1E1E', // VS Code-like dark background
    light: '#252526', // VS Code-like lighter dark
    dark: '#1A1A1A',
    contrastText: '#FFFFFF',
};

const lightGrey = {
    main: '#F3F3F3',
    light: '#FFFFFF',
    dark: '#E1E1E1',
    contrastText: '#000000',
};

export const getTheme = (mode: 'light' | 'dark') =>
    createTheme({
        palette: {
            mode,
            ...(mode === 'dark' ? {
                primary: {
                    main: '#007ACC', // VS Code blue
                    contrastText: '#FFFFFF',
                },
                background: {
                    default: darkGrey.main,
                    paper: darkGrey.light,
                },
                text: {
                    primary: '#CCCCCC',
                    secondary: '#9D9D9D',
                },
            } : {
                primary: {
                    main: '#0078D4', // Microsoft blue
                    contrastText: '#FFFFFF',
                },
                background: {
                    default: lightGrey.main,
                    paper: lightGrey.light,
                },
            }),
        },
        components: {
            MuiAppBar: {
                styleOverrides: {
                    root: {
                        backgroundColor: mode === 'dark' ? darkGrey.main : undefined,
                    },
                },
            },
            MuiTabs: {
                styleOverrides: {
                    root: {
                        backgroundColor: mode === 'dark' ? darkGrey.light : lightGrey.main,
                        '& .MuiTab-root': {
                            color: mode === 'dark' ? '#CCCCCC' : '#666666',
                            '&.Mui-selected': {
                                color: mode === 'dark' ? '#FFFFFF' : '#000000',
                            },
                        },
                    },
                },
            },
            MuiCard: {
                styleOverrides: {
                    root: {
                        backgroundColor: mode === 'dark' ? darkGrey.light : undefined,
                    },
                },
            },
            MuiDialog: {
                styleOverrides: {
                    paper: {
                        backgroundColor: mode === 'dark' ? darkGrey.light : undefined,
                    },
                },
            },
        },
    });