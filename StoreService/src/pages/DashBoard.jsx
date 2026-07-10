import React from 'react';
import {
  Grid, Typography, Box, Card, CardContent, Alert, Skeleton,
} from '@mui/material';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import InventoryIcon from '@mui/icons-material/Inventory';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import StatCard from '../components/StatCard';
import RecentOrders from '../components/RecentOrders';
import { useOrders } from '../customHooks/useOrders';
import { useProducts } from '../customHooks/useProduct';
import { useStoreContext } from '../context/StoreContext';
import { formatCurrency } from '../utils/helpers';
import { ORDER_STATUS } from '../utils/constants';

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6b7280'];

const Dashboard = () => {
  const { storeId } = useStoreContext();
  const { orders, stats, loading: oLoading } = useOrders(storeId);
  const { products, loading: pLoading } = useProducts(storeId);

  const totalRevenue = orders
    .filter((o) => ![ORDER_STATUS.REJECTED, ORDER_STATUS.CANCELLED].includes(o.status))
    .reduce((s, o) => s + (o.totalAmount ?? o.total ?? 0), 0);

  const pending = orders.filter((o) => o.status === ORDER_STATUS.PENDING).length;
  const delivered = orders.filter((o) => o.status === ORDER_STATUS.DELIVERED).length;
  const rejected = orders.filter((o) => o.status === ORDER_STATUS.REJECTED).length;

  const statusBarData = [
    { name: 'Pending', count: pending },
    { name: 'Accepted', count: orders.filter((o) => o.status === ORDER_STATUS.ACCEPTED).length },
    { name: 'Packed', count: orders.filter((o) => o.status === ORDER_STATUS.PACKED).length },
    { name: 'Shipped', count: orders.filter((o) => o.status === ORDER_STATUS.SHIPPED).length },
    { name: 'Delivered', count: delivered },
    { name: 'Rejected', count: rejected },
    { name: 'Cancelled', count: orders.filter((o) => o.status === ORDER_STATUS.CANCELLED).length },
  ];

  // Category breakdown from order items
  const catMap = {};
  orders.forEach((o) => (o.items ?? []).forEach((item) => {
    const c = item.category || item.productCategory || 'Other';
    catMap[c] = (catMap[c] || 0) + (item.quantity ?? 1);
  }));
  const catPieData = Object.entries(catMap).map(([name, value]) => ({ name, value }));

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} gutterBottom>Dashboard</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Welcome back! Here's your store at a glance.
      </Typography>

      {/* ── Stats ── */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { title: 'Total Revenue', value: formatCurrency(totalRevenue), icon: <AttachMoneyIcon />, color: 'success', trend: 'up', trendValue: '+14%' },
          { title: 'Total Orders', value: orders.length, icon: <ShoppingCartIcon />, color: 'primary', trend: 'up', trendValue: '+8%' },
          { title: 'Active Products', value: products.filter((p) => p.active !== false).length, icon: <InventoryIcon />, color: 'info', trend: 'up', trendValue: '+3%' },
          { title: 'Pending Orders', value: pending, icon: <PendingActionsIcon />, color: 'warning', trend: 'down', trendValue: '-2%' },
          { title: 'Delivered', value: delivered, icon: <CheckCircleIcon />, color: 'success' },
          { title: 'Rejected/Cancelled', value: rejected + orders.filter((o) => o.status === ORDER_STATUS.CANCELLED).length, icon: <CancelIcon />, color: 'error' },
        ].map((s) => (
          <Grid item xs={12} sm={6} md={4} key={s.title}>
            <StatCard {...s} loading={oLoading || pLoading} />
          </Grid>
        ))}
      </Grid>

      {/* ── Charts ── */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={7}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Orders by Status</Typography>
              <Box sx={{ height: 340, mt: 1 }}>
                {oLoading
                  ? <Skeleton variant="rectangular" height={340} sx={{ borderRadius: 2 }} />
                  : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={statusBarData} barCategoryGap="35%">
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Orders by Category</Typography>
              <Box sx={{ height: 340, mt: 1 }}>
                {oLoading
                  ? <Skeleton variant="rectangular" height={340} sx={{ borderRadius: 2 }} />
                  : catPieData.length === 0
                    ? <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                      <Typography color="text.disabled">No data</Typography>
                    </Box>
                    : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={catPieData} cx="50%" cy="42%" outerRadius={100} dataKey="value">
                            {catPieData.map((_, i) => (
                              <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ── Recent Orders ── */}
      <RecentOrders orders={orders} loading={oLoading} />
    </Box>
  );
};

export default Dashboard;