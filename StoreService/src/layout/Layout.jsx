import React, { useState } from 'react';
import { Box, Toolbar } from '@mui/material';
import Header from './Header';
import Sidebar from './Sidebar';
import { DRAWER_WIDTH } from '../utils/constants';

const Layout = ({ children, onThemeToggle, isDarkMode }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Header onMenuToggle={() => setMobileOpen(!mobileOpen)} onThemeToggle={onThemeToggle} isDarkMode={isDarkMode} />
      <Sidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <Box component="main"
        sx={{ flexGrow: 1, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` }, minHeight: '100vh' }}>
        <Toolbar />
        <Box sx={{ p: { xs: 2, sm: 3 } }}>{children}</Box>
      </Box>
    </Box>
  );
};

export default Layout;