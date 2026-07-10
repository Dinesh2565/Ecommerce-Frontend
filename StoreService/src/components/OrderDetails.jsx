import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, Grid, Divider,
  Button, IconButton, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Avatar, Paper,
  Stepper, Step, StepLabel, Chip, Alert, CircularProgress,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PaymentIcon from '@mui/icons-material/Payment';
import NoteIcon from '@mui/icons-material/Note';
import RefreshIcon from '@mui/icons-material/Refresh';
import OrderStatusChip from './OrderStatusChip';
import ConfirmDialog from '../context/ConfirmDialogBox';
import PageLoader from './LoadingSpinner';
import { useSingleOrder } from '../customHooks/useOrders';
import { useOrders } from '../customHooks/useOrders';
import { useStoreContext } from '../context/StoreContext';
import { formatCurrency, formatDate, getStatusTransitions } from '../utils/helpers';
import { ORDER_STATUS, ORDER_STATUS_LABELS } from '../utils/constants';

const STEPS = [ORDER_STATUS.PENDING, ORDER_STATUS.ACCEPTED, ORDER_STATUS.PACKED, ORDER_STATUS.SHIPPED, ORDER_STATUS.DELIVERED];

const ACTION_BTN_META = {
  ACCEPTED: { label: 'Accept Order', icon: <CheckCircleIcon />, color: 'info' },
  REJECTED: { label: 'Reject Order', icon: <CancelIcon />, color: 'error' },
  PACKED: { label: 'Mark as Packed', icon: <Inventory2Icon />, color: 'secondary' },
  SHIPPED: { label: 'Mark as Shipped', icon: <LocalShippingIcon />, color: 'primary' },
  DELIVERED: { label: 'Mark as Delivered', icon: <CheckCircleIcon />, color: 'success' },
  CANCELLED: { label: 'Cancel Order', icon: <CancelIcon />, color: 'error' },
};

const InfoRow = ({ icon: Icon, label, value }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
    <Icon color="action" fontSize="small" sx={{ mt: 0.2 }} />
    <Box>
      {label && <Typography variant="caption" color="text.secondary">{label}</Typography>}
      <Typography variant="body2">{value}</Typography>
    </Box>
  </Box>
);

const OrderDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { storeId } = useStoreContext();
  const { order, loading, error, refetch, setOrder } = useSingleOrder(id);
  const { accept, reject, pack, ship, deliver, cancel } = useOrders(storeId);

  const [confirm, setConfirm] = useState(null); // newStatus string
  const [actioning, setActioning] = useState(false);

  if (loading) return <PageLoader message="Loading order…" />;
  if (error || !order) return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/orders')}>Back</Button>
      <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{error || 'Order not found'}</Alert>
    </Box>
  );

  const activeStep = STEPS.indexOf(order.status);
  const isTerminal = [ORDER_STATUS.REJECTED, ORDER_STATUS.CANCELLED].includes(order.status);
  const transitions = getStatusTransitions(order.status);

  const executeAction = async (newStatus, reason) => {
    setActioning(true);
    const dispatch = { ACCEPTED: () => accept(id), REJECTED: () => reject(id, reason), PACKED: () => pack(id), SHIPPED: () => ship(id), DELIVERED: () => deliver(id), CANCELLED: () => cancel(id, reason) };
    const result = await dispatch[newStatus]?.();
    if (result?.success) {
      setOrder((prev) => ({ ...prev, status: newStatus }));
    }
    setActioning(false);
    setConfirm(null);
  };

  const requiresReason = (s) => s === ORDER_STATUS.REJECTED || s === ORDER_STATUS.CANCELLED;

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate('/orders')}><ArrowBackIcon /></IconButton>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Typography variant="h4" fontWeight={800}>{order.orderId || order.id}</Typography>
              <OrderStatusChip status={order.status} size="medium" />
            </Box>
            <Typography variant="body2" color="text.secondary">
              Placed: {formatDate(order.createdAt)} · Updated: {formatDate(order.updatedAt)}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <IconButton onClick={refetch} disabled={actioning}><RefreshIcon /></IconButton>
          {transitions.map((s) => {
            const meta = ACTION_BTN_META[s];
            return (
              <Button key={s}
                variant={requiresReason(s) ? 'outlined' : 'contained'}
                color={meta?.color || 'primary'}
                startIcon={actioning ? <CircularProgress size={16} color="inherit" /> : meta?.icon}
                disabled={actioning}
                onClick={() => setConfirm(s)}
                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}>
                {meta?.label || s}
              </Button>
            );
          })}
        </Box>
      </Box>

      {/* ── Stepper ── */}
      {!isTerminal && (
        <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', mb: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Order Journey</Typography>
            <Stepper activeStep={activeStep} alternativeLabel sx={{ mt: 3 }}>
              {STEPS.map((s) => (
                <Step key={s}><StepLabel><Typography variant="body2" fontWeight={500}>{ORDER_STATUS_LABELS[s]}</Typography></StepLabel></Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>
      )}

      {isTerminal && (
        <Alert severity={order.status === ORDER_STATUS.REJECTED ? 'error' : 'warning'} sx={{ mb: 3, borderRadius: 2 }}>
          This order was <strong>{ORDER_STATUS_LABELS[order.status]?.toLowerCase()}</strong>.
          {order.rejectionReason && ` Reason: ${order.rejectionReason}`}
          {order.cancellationReason && ` Reason: ${order.cancellationReason}`}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* ── Items ── */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Order Items ({order.items?.length ?? 0})
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      {['Product', 'Category', 'Qty', 'Unit Price', 'Subtotal'].map((h) => (
                        <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(order.items ?? []).map((item, i) => (
                      <TableRow key={i}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar src={item.imageUrl || item.image} variant="rounded" sx={{ width: 46, height: 46 }} />
                            <Box>
                              <Typography variant="body2" fontWeight={700}>{item.productName || item.name}</Typography>
                              <Typography variant="caption" color="text.secondary">SKU: {item.sku || item.productId}</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip label={item.category || item.productCategory || '–'} size="small" variant="outlined" sx={{ fontSize: '0.68rem' }} />
                        </TableCell>
                        <TableCell><Chip label={item.quantity} size="small" /></TableCell>
                        <TableCell><Typography variant="body2">{formatCurrency(item.price)}</Typography></TableCell>
                        <TableCell><Typography variant="body2" fontWeight={700}>{formatCurrency(item.price * item.quantity)}</Typography></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Totals */}
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                <Box sx={{ width: 300 }}>
                  {[
                    { label: 'Subtotal', value: order.subtotal ?? order.subTotal },
                    { label: 'Shipping', value: order.shippingCost ?? order.shipping },
                    { label: 'Tax', value: order.tax },
                  ].map(({ label, value }) => value != null && (
                    <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
                      <Typography variant="body2" color="text.secondary">{label}</Typography>
                      <Typography variant="body2">{formatCurrency(value)}</Typography>
                    </Box>
                  ))}
                  <Divider sx={{ my: 1.5 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="subtitle1" fontWeight={800}>Total</Typography>
                    <Typography variant="subtitle1" fontWeight={800} color="primary">
                      {formatCurrency(order.totalAmount ?? order.total)}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* ── Sidebar ── */}
        <Grid item xs={12} lg={4}>
          {/* Customer */}
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Customer</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.8 }}>
                <InfoRow icon={PersonIcon} value={order.customerName || order.customer?.name || '–'} />
                <InfoRow icon={EmailIcon} value={order.customerEmail || order.customer?.email || '–'} />
                <InfoRow icon={PhoneIcon} value={order.customerPhone || order.customer?.phone || '–'} />
              </Box>
            </CardContent>
          </Card>

          {/* Shipping */}
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Shipping Address</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', gap: 1.5 }}>
                <LocationOnIcon color="action" fontSize="small" sx={{ mt: 0.2 }} />
                <Box>
                  {order.shippingAddress
                    ? typeof order.shippingAddress === 'string'
                      ? <Typography variant="body2">{order.shippingAddress}</Typography>
                      : <>
                        <Typography variant="body2">{order.shippingAddress.street}</Typography>
                        <Typography variant="body2">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}</Typography>
                        <Typography variant="body2">{order.shippingAddress.country}</Typography>
                      </>
                    : <Typography variant="body2" color="text.secondary">No address provided</Typography>
                  }
                </Box>
              </Box>
            </CardContent>
          </Card>

          {/* Payment */}
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Payment</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PaymentIcon color="action" fontSize="small" />
                    <Typography variant="body2">Method</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={600}>{order.paymentMethod || '–'}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Status</Typography>
                  <Chip
                    label={order.paymentStatus || '–'}
                    size="small"
                    color={order.paymentStatus?.toLowerCase() === 'paid' ? 'success' : 'warning'}
                    sx={{ textTransform: 'capitalize', fontWeight: 600 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>

          {/* Notes */}
          {(order.notes || order.customerNote) && (
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Notes</Typography>
                <Divider sx={{ mb: 2 }} />
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  <NoteIcon color="action" fontSize="small" sx={{ mt: 0.2 }} />
                  <Typography variant="body2" color="text.secondary">{order.notes || order.customerNote}</Typography>
                </Box>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Confirm Dialog */}
      {confirm && (
        <ConfirmDialog
          open
          title={ACTION_BTN_META[confirm]?.label || 'Update Status'}
          message={`Update order ${order.orderId || order.id} to "${ORDER_STATUS_LABELS[confirm]}"? The customer will be notified.`}
          confirmText="Confirm"
          confirmColor={requiresReason(confirm) ? 'error' : 'primary'}
          requireReason={requiresReason(confirm)}
          reasonLabel={confirm === ORDER_STATUS.REJECTED ? 'Rejection reason' : 'Cancellation reason'}
          onConfirm={(reason) => executeAction(confirm, reason)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </Box>
  );
};

export default OrderDetails;