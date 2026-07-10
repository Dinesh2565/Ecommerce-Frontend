import React, { useState } from 'react';
import {
  AppBar, Toolbar, IconButton, Typography, Badge, Box,
  Menu, MenuItem, ListItemIcon, ListItemText, Divider,
  Tooltip, Chip,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import RefreshIcon from '@mui/icons-material/Refresh';
import CircleIcon from '@mui/icons-material/Circle';
import { DRAWER_WIDTH } from '../utils/constants';
import { useStoreContext } from '../context/StoreContext';
import { useOrders } from '../CustomHooks/useOrders';

const Header = ({ onMenuToggle, onThemeToggle, isDarkMode }) => {
  const { storeId } = useStoreContext();
  const { orders, refetch } = useOrders(storeId);
  const [notifAnchor, setNotifAnchor] = useState(null);

  // Build a simple activity feed from recent order changes
  const activities = orders
    .slice()
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 8)
    .map((o) => ({
      id: o.id,
      text: `Order ${o.orderId || o.id} is ${o.status}`,
      status: o.status,
      time: o.updatedAt,
    }));

  const pendingCount = orders.filter((o) => o.status === 'PENDING').length;

  const statusColor = (s) => {
    const map = { PENDING: '#f59e0b', ACCEPTED: '#06b6d4', DELIVERED: '#10b981', REJECTED: '#ef4444', CANCELLED: '#6b7280' };
    return map[s] || '#3b82f6';
  };

  return (
    <AppBar position="fixed" elevation={0}
      sx={{
        width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
        ml: { md: `${DRAWER_WIDTH}px` },
        bgcolor: 'background.paper',
        borderBottom: '1px solid', borderColor: 'divider',
        color: 'text.primary',
      }}>
      <Toolbar sx={{ gap: 1 }}>
        <IconButton edge="start" onClick={onMenuToggle} sx={{ display: { md: 'none' } }}>
          <MenuIcon />
        </IconButton>

        <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>
          Store Manager
        </Typography>

        {pendingCount > 0 && (
          <Chip label={`${pendingCount} Pending`} color="warning" size="small" sx={{ fontWeight: 600 }} />
        )}

        <Tooltip title="Refresh data">
          <IconButton onClick={refetch}><RefreshIcon /></IconButton>
        </Tooltip>

        <Tooltip title={isDarkMode ? 'Light mode' : 'Dark mode'}>
          <IconButton onClick={onThemeToggle}>
            {isDarkMode ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>
        </Tooltip>

        <Tooltip title="Activity">
          <IconButton onClick={(e) => setNotifAnchor(e.currentTarget)}>
            <Badge badgeContent={pendingCount} color="error" max={99}>
              <NotificationsIcon />
            </Badge>
          </IconButton>
        </Tooltip>

        <Menu anchorEl={notifAnchor} open={Boolean(notifAnchor)} onClose={() => setNotifAnchor(null)}
          PaperProps={{ sx: { width: 340, maxHeight: 420, borderRadius: 2 } }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}>
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="subtitle2" fontWeight={700}>Recent Order Activity</Typography>
          </Box>
          <Divider />
          {activities.length === 0
            ? <Box sx={{ py: 4, textAlign: 'center' }}><Typography variant="body2" color="text.secondary">No activity yet</Typography></Box>
            : activities.map((a) => (
              <MenuItem key={a.id} sx={{ py: 1.2, whiteSpace: 'normal' }}>
                <ListItemIcon sx={{ minWidth: 24 }}>
                  <CircleIcon sx={{ fontSize: 10, color: statusColor(a.status) }} />
                </ListItemIcon>
                <ListItemText
                  primary={a.text}
                  primaryTypographyProps={{ fontSize: '0.83rem' }}
                />
              </MenuItem>
            ))}
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Header;