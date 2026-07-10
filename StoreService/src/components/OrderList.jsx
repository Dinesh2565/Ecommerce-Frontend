import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Avatar, IconButton,
  Tooltip, Button, Menu, MenuItem, ListItemIcon, ListItemText,
  Chip, TablePagination, TextField, Grid, Tabs, Tab, Alert,
  Skeleton,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import RefreshIcon from '@mui/icons-material/Refresh';
import OrderStatusChip from './OrderStatusChip';
import ConfirmDialog from '../context/ConfirmDialogBox';
import EmptyState from '../components/EmptyPage';
import SearchBar from '../components/SearchBar';
import { useOrders } from '../customHooks/useOrders';
import { useStoreContext } from '../context/StoreContext';
import { formatCurrency, formatDate, getStatusTransitions, getInitials } from '../utils/helpers';
import { ORDER_STATUS, ORDER_STATUS_LABELS, PRODUCT_CATEGORIES } from '../utils/constants';

const STATUS_ACTION_META = {
  ACCEPTED: { label: 'Accept Order', icon: <CheckCircleIcon fontSize="small" color="info" />, color: 'primary', requireReason: false },
  REJECTED: { label: 'Reject Order', icon: <CancelIcon fontSize="small" color="error" />, color: 'error', requireReason: true },
  PACKED: { label: 'Mark as Packed', icon: <Inventory2Icon fontSize="small" color="secondary" />, color: 'secondary', requireReason: false },
  SHIPPED: { label: 'Mark as Shipped', icon: <LocalShippingIcon fontSize="small" color="primary" />, color: 'primary', requireReason: false },
  DELIVERED: { label: 'Mark as Delivered', icon: <CheckCircleIcon fontSize="small" color="success" />, color: 'success', requireReason: false },
  CANCELLED: { label: 'Cancel Order', icon: <CancelIcon fontSize="small" color="error" />, color: 'error', requireReason: true },
};

const OrderList = () => {
  const navigate = useNavigate();
  const { storeId } = useStoreContext();
  const { orders, loading, error, refetch, accept, reject, pack, ship, deliver, cancel } = useOrders(storeId);

  const [search, setSearch] = useState('');
  const [tabStatus, setTabStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(0);
  const [rpp, setRpp] = useState(10);

  // Status action confirm state
  const [confirm, setConfirm] = useState(null); // { orderId, newStatus }
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);

  const filtered = useMemo(() => {
    return orders
      .filter((o) => {
        if (tabStatus !== 'all' && o.status !== tabStatus) return false;
        if (search) {
          const q = search.toLowerCase();
          if (!`${o.orderId ?? o.id} ${o.customerName ?? ''} ${o.customer?.name ?? ''}`.toLowerCase().includes(q)) return false;
        }
        if (category !== 'all') {
          const hasCategory = (o.items ?? []).some((i) => (i.category || i.productCategory) === category);
          if (!hasCategory) return false;
        }
        if (dateFrom && new Date(o.createdAt) < new Date(dateFrom)) return false;
        if (dateTo && new Date(o.createdAt) > new Date(dateTo)) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [orders, tabStatus, search, category, dateFrom, dateTo]);

  const paginated = filtered.slice(page * rpp, page * rpp + rpp);

  const counts = useMemo(() => {
    const c = { all: orders.length };
    Object.values(ORDER_STATUS).forEach((s) => { c[s] = orders.filter((o) => o.status === s).length; });
    return c;
  }, [orders]);

  const dispatchStatusChange = useCallback(async (orderId, newStatus, reason) => {
    const actions = { ACCEPTED: accept, REJECTED: () => reject(orderId, reason), PACKED: pack, SHIPPED: ship, DELIVERED: deliver, CANCELLED: () => cancel(orderId, reason) };
    const fn = actions[newStatus];
    if (fn) await (newStatus === 'REJECTED' || newStatus === 'CANCELLED' ? fn() : fn(orderId));
  }, [accept, reject, pack, ship, deliver, cancel]);

  const confirmChange = async (reason) => {
    await dispatchStatusChange(confirm.orderId, confirm.newStatus, reason);
    setConfirm(null);
  };

  const tabs = [
    { val: 'all', label: 'All' },
    { val: ORDER_STATUS.PENDING, label: 'Pending', color: 'warning' },
    { val: ORDER_STATUS.ACCEPTED, label: 'Accepted', color: 'info' },
    { val: ORDER_STATUS.PACKED, label: 'Packed', color: 'secondary' },
    { val: ORDER_STATUS.SHIPPED, label: 'Shipped', color: 'primary' },
    { val: ORDER_STATUS.DELIVERED, label: 'Delivered', color: 'success' },
    { val: ORDER_STATUS.REJECTED, label: 'Rejected', color: 'error' },
    { val: ORDER_STATUS.CANCELLED, label: 'Cancelled' },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Orders</Typography>
          <Typography variant="body2" color="text.secondary">Manage and fulfil customer orders</Typography>
        </Box>
        <Button variant="outlined" startIcon={<RefreshIcon />} onClick={refetch} sx={{ borderRadius: 2 }}>Refresh</Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

      {/* Status Tabs */}
      <Paper sx={{ mb: 3, borderRadius: 2, overflowX: 'auto' }}>
        <Tabs value={tabStatus} onChange={(_, v) => { setTabStatus(v); setPage(0); }}
          variant="scrollable" scrollButtons="auto"
          sx={{ '& .MuiTab-root': { textTransform: 'none', fontWeight: 500, minHeight: 54 } }}>
          {tabs.map(({ val, label, color }) => (
            <Tab key={val} value={val} label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {label}
                <Chip label={counts[val] ?? 0} size="small" color={color || 'default'} sx={{ height: 20, fontSize: '0.7rem' }} />
              </Box>
            } />
          ))}
        </Tabs>
      </Paper>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <SearchBar value={search} onChange={setSearch} placeholder="Search by order ID or customer…" />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField select fullWidth size="small" label="Category" value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(0); }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
              <MenuItem value="all">All Categories</MenuItem>
              {PRODUCT_CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={2.5}>
            <TextField fullWidth size="small" type="date" label="From" value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)} InputLabelProps={{ shrink: true }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
          </Grid>
          <Grid item xs={12} sm={2.5}>
            <TextField fullWidth size="small" type="date" label="To" value={dateTo}
              onChange={(e) => setDateTo(e.target.value)} InputLabelProps={{ shrink: true }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {filtered.length} order{filtered.length !== 1 ? 's' : ''} found
      </Typography>

      {loading ? (
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Box key={i} sx={{ px: 3, py: 2 }}><Skeleton variant="text" height={40} /></Box>
          ))}
        </Paper>
      ) : filtered.length === 0 ? (
        <EmptyState title="No orders found" description="Try a different status tab or adjust your filters." />
      ) : (
        <Paper sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  {['Order ID', 'Customer', 'Items', 'Categories', 'Total', 'Status', 'Date', ''].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {paginated.map((order) => {
                  const name = order.customerName || order.customer?.name || '—';
                  const categories = [...new Set((order.items ?? []).map((i) => i.category || i.productCategory).filter(Boolean))];
                  const transitions = getStatusTransitions(order.status);

                  return (
                    <TableRow key={order.id} hover sx={{ cursor: 'pointer' }}>
                      <TableCell onClick={() => navigate(`/orders/${order.id}`)}>
                        <Typography variant="body2" fontWeight={700} color="primary">
                          {order.orderId || order.id}
                        </Typography>
                      </TableCell>
                      <TableCell onClick={() => navigate(`/orders/${order.id}`)}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ width: 34, height: 34, fontSize: '0.78rem', bgcolor: 'primary.lighter', color: 'primary.main' }}>
                            {getInitials(name)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>{name}</Typography>
                            <Typography variant="caption" color="text.secondary">{order.customer?.email || order.customerEmail || ''}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell onClick={() => navigate(`/orders/${order.id}`)}>
                        <Typography variant="body2">{order.items?.length ?? 0}</Typography>
                      </TableCell>
                      <TableCell onClick={() => navigate(`/orders/${order.id}`)}>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {categories.slice(0, 2).map((c) => (
                            <Chip key={c} label={c} size="small" variant="outlined" sx={{ fontSize: '0.65rem', height: 20 }} />
                          ))}
                          {categories.length > 2 && <Chip label={`+${categories.length - 2}`} size="small" sx={{ fontSize: '0.65rem', height: 20 }} />}
                        </Box>
                      </TableCell>
                      <TableCell onClick={() => navigate(`/orders/${order.id}`)}>
                        <Typography variant="body2" fontWeight={700}>
                          {formatCurrency(order.totalAmount ?? order.total ?? 0)}
                        </Typography>
                      </TableCell>
                      <TableCell onClick={() => navigate(`/orders/${order.id}`)}>
                        <OrderStatusChip status={order.status} />
                      </TableCell>
                      <TableCell onClick={() => navigate(`/orders/${order.id}`)}>
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(order.createdAt)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {transitions.length > 0 && (
                          <Tooltip title="Change status">
                            <IconButton size="small" onClick={(e) => { setMenuAnchor(e.currentTarget); setActiveOrder(order); }}>
                              <MoreVertIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rpp}
            onRowsPerPageChange={(e) => { setRpp(parseInt(e.target.value, 10)); setPage(0); }}
            rowsPerPageOptions={[5, 10, 25, 50]}
          />
        </Paper>
      )}

      {/* Status Menu */}
      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)}
        onClose={() => { setMenuAnchor(null); setActiveOrder(null); }}
        PaperProps={{ sx: { borderRadius: 2, minWidth: 210 } }}>
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={700} letterSpacing={0.5}>
            UPDATE STATUS
          </Typography>
        </Box>
        {getStatusTransitions(activeOrder?.status ?? '').map((s) => {
          const meta = STATUS_ACTION_META[s];
          return (
            <MenuItem key={s} onClick={() => { setMenuAnchor(null); setConfirm({ orderId: activeOrder.id, newStatus: s }); }}>
              <ListItemIcon>{meta?.icon}</ListItemIcon>
              <ListItemText>{meta?.label || ORDER_STATUS_LABELS[s]}</ListItemText>
            </MenuItem>
          );
        })}
      </Menu>

      {/* Confirmation Dialog */}
      {confirm && (
        <ConfirmDialog
          open
          title="Update Order Status"
          message={`Change status to "${ORDER_STATUS_LABELS[confirm.newStatus]}"?`}
          confirmText="Update"
          confirmColor={confirm.newStatus === 'REJECTED' || confirm.newStatus === 'CANCELLED' ? 'error' : 'primary'}
          requireReason={STATUS_ACTION_META[confirm.newStatus]?.requireReason}
          reasonLabel={confirm.newStatus === 'REJECTED' ? 'Rejection reason' : 'Cancellation reason'}
          onConfirm={confirmChange}
          onCancel={() => setConfirm(null)}
        />
      )}
    </Box>
  );
};

export default OrderList;