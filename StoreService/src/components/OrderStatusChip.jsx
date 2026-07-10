import React from 'react';
import { Chip } from '@mui/material';
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../utils/constants';

const OrderStatusChip = ({ status, size = 'small', ...rest }) => (
  <Chip
    label={ORDER_STATUS_LABELS[status] ?? status}
    color={ORDER_STATUS_COLORS[status] ?? 'default'}
    size={size}
    sx={{ fontWeight: 600, textTransform: 'capitalize', ...rest?.sx }}
  />
);

export default OrderStatusChip;