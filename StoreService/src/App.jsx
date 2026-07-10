import React, { useState, useMemo } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Layout from "./layout/Layout"
import Dashboard from './pages/Dashboard';
import ProductList from './components/ProductList';
import ProductForm from './pages/ProductForm';
import OrderList from './components/OrderList';
import OrderDetail from './components/OrderDetails';

import { StoreProvider } from './context/StoreContext';

import RegisterPage from "./RegisterPage"
import LoginPage from './LoginPage'
const buildTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: { main: '#3b82f6', light: '#60a5fa', dark: '#2563eb', lighter: mode === 'light' ? '#eff6ff' : '#1d3461', contrastText: '#fff' },
      secondary: { main: '#8b5cf6', light: '#a78bfa', dark: '#7c3aed', lighter: mode === 'light' ? '#f5f3ff' : '#2d2150' },
      success: { main: '#10b981', light: '#34d399', dark: '#059669', lighter: mode === 'light' ? '#ecfdf5' : '#0c2e20' },
      warning: { main: '#f59e0b', light: '#fbbf24', dark: '#d97706', lighter: mode === 'light' ? '#fffbeb' : '#3d2a04' },
      error: { main: '#ef4444', light: '#f87171', dark: '#dc2626', lighter: mode === 'light' ? '#fef2f2' : '#3d1215' },
      info: { main: '#06b6d4', light: '#22d3ee', dark: '#0891b2', lighter: mode === 'light' ? '#ecfeff' : '#0d2f38' },
      background: { default: mode === 'light' ? '#f8fafc' : '#0f172a', paper: mode === 'light' ? '#ffffff' : '#1e293b' },
      text: { primary: mode === 'light' ? '#0f172a' : '#f1f5f9', secondary: mode === 'light' ? '#64748b' : '#94a3b8', disabled: mode === 'light' ? '#94a3b8' : '#475569' },
      divider: mode === 'light' ? '#e2e8f0' : '#334155',
      action: { hover: mode === 'light' ? '#f1f5f9' : '#334155' },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", sans-serif',
    },
    shape: { borderRadius: 8 },
    components: {
      MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, borderRadius: 8 } } },
      MuiCard: { styleOverrides: { root: { borderRadius: 12 } } },
      MuiTableHead: { styleOverrides: { root: { '& .MuiTableCell-head': { fontWeight: 700, backgroundColor: mode === 'light' ? '#f8fafc' : '#0f172a' } } } },
      MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
      MuiAlert: { styleOverrides: { root: { borderRadius: 10 } } },
    },
  });

function App() {
  const [mode, setMode] = useState('light');
  const theme = useMemo(() => buildTheme(mode), [mode]);

  return (
    <>
      {/* <RegisterPage /> */}
      <LoginPage />
    </>
  )
  //   <ThemeProvider theme={theme}>
  //     <CssBaseline />
  //     <StoreProvider>
  //       <BrowserRouter>
  //         <Layout onThemeToggle={() => setMode((m) => m === 'light' ? 'dark' : 'light')} isDarkMode={mode === 'dark'}>
  //           <Routes>
  //             <Route path="/" element={<Dashboard />} />
  //             <Route path="/products" element={<ProductList />} />
  //             <Route path="/products/new" element={<ProductForm />} />
  //             <Route path="/products/edit/:id" element={<ProductForm />} />
  //             <Route path="/orders" element={<OrderList />} />
  //             <Route path="/orders/:id" element={<OrderDetail />} />

  //           </Routes>
  //         </Layout>
  //       </BrowserRouter>
  //     </StoreProvider>
  //     <ToastContainer position="bottom-right" autoClose={4000} theme={mode} />
  //   </ThemeProvider>

}

export default App;