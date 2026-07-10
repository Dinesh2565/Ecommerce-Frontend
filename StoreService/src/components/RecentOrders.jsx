import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card, CardContent, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Box, Button, Avatar, Skeleton,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import OrderStatusChip  from './OrderStatusChip';
import { formatCurrency, formatDateShort, getInitials } from '../utils/helpers';

const RecentOrders = ({ orders = [], loading }) => {
  const navigate = useNavigate();
  const recent = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  return (
    <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
      <CardContent sx={{ p: 0 }}>
        <Box sx={{ p: 3, pb: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={700}>Recent Orders</Typography>
          <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/orders')}>
            View All
          </Button>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date'].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 600 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((__, j) => (
                      <TableCell key={j}><Skeleton variant="text" /></TableCell>
                    ))}
                  </TableRow>
                ))
                : recent.map((order) => (
                  <TableRow key={order.id} hover sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/orders/${order.id}`)}>
                    <TableCell>
                      <Typography variant="body2" fontWeight={700} color="primary">
                        {order.orderId || order.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ width: 30, height: 30, fontSize: '0.75rem', bgcolor: 'primary.lighter', color: 'primary.main' }}>
                          {getInitials(order.customerName || order.customer?.name || '?')}
                        </Avatar>
                        <Typography variant="body2">
                          {order.customerName || order.customer?.name || '–'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{order.items?.length ?? '–'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {formatCurrency(order.totalAmount ?? order.total)}
                      </Typography>
                    </TableCell>
                    <TableCell><OrderStatusChip status={order.status} /></TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {formatDateShort(order.createdAt)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};

export default RecentOrders;