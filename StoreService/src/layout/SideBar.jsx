import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer, List, ListItem, ListItemButton, ListItemIcon,
  ListItemText, Typography, Box, Divider, Avatar, Chip,
  useTheme, useMediaQuery,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AddBoxIcon from '@mui/icons-material/AddBox';
import StorefrontIcon from '@mui/icons-material/Storefront';
import SettingsIcon from '@mui/icons-material/Settings';
import { DRAWER_WIDTH } from '../utils/constants';
import { useOrders } from '../CustomHooks/useOrders';
import { useStoreContext } from '../context/StoreContext';

const NAV = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { text: 'Products', icon: <InventoryIcon />, path: '/products' },
  { text: 'Add Product', icon: <AddBoxIcon />, path: '/products/new' },
  { text: 'Orders', icon: <ShoppingCartIcon />, path: '/orders' },

];

const Sidebar = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { storeId } = useStoreContext();
  const { orders } = useOrders(storeId);
  const pendingCount = orders.filter((o) => o.status === 'PENDING').length;

  const go = (path) => { navigate(path); if (isMobile) onClose(); };

  const content = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Brand */}
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 42, height: 42 }}>
          <StorefrontIcon />
        </Avatar>
        <Box>
          <Typography variant="subtitle1" fontWeight={700} color="primary.main">
            StoreHub
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Management Portal
          </Typography>
        </Box>
      </Box>
      <Divider />

      {/* Nav */}
      <List sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
        {NAV.map(({ text, icon, path }) => {
          const active =
            path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
          return (
            <ListItem key={text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => go(path)}
                sx={{
                  borderRadius: 2,
                  bgcolor: active ? 'primary.main' : 'transparent',
                  color: active ? 'primary.contrastText' : 'text.primary',
                  '&:hover': { bgcolor: active ? 'primary.dark' : 'action.hover' },
                  '& .MuiListItemIcon-root': { color: active ? 'primary.contrastText' : 'text.secondary' },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>{icon}</ListItemIcon>
                <ListItemText
                  primary={text}
                  primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: active ? 600 : 400 }}
                />
                {text === 'Orders' && pendingCount > 0 && (
                  <Chip label={pendingCount} size="small"
                    color={active ? 'secondary' : 'error'}
                    sx={{ height: 22, fontSize: '0.72rem' }} />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Divider />
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer variant="temporary" open={open} onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, borderRight: 'none', boxShadow: 4 } }}>
        {content}
      </Drawer>
    );
  }

  return (
    <Drawer variant="permanent" open
      sx={{ width: DRAWER_WIDTH, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, borderRight: '1px solid', borderColor: 'divider' } }}>
      {content}
    </Drawer>
  );
};

export default Sidebar;

// when i click the addproduct the backgorund color of the products is also gettting changed, tell me the reason for it