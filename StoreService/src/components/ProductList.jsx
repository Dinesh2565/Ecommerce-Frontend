import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Grid, MenuItem, TextField,
  Paper, Tabs, Tab, Chip, ToggleButtonGroup, ToggleButton,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Avatar, IconButton, Tooltip, Alert, Skeleton,
} from '@mui/material';
import AddIcon           from '@mui/icons-material/Add';
import GridViewIcon      from '@mui/icons-material/GridView';
import ViewListIcon      from '@mui/icons-material/ViewList';
import EditIcon          from '@mui/icons-material/Edit';
import DeleteIcon        from '@mui/icons-material/Delete';
import VisibilityIcon    from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import RefreshIcon       from '@mui/icons-material/Refresh';
import SearchBar      from './SearchBar';
import ProductCard    from './ProductCard';
import ConfirmDialog  from '../context/ConfirmDialogBox';
import EmptyState     from './EmptyPage';
import { useProducts }     from '../customHooks/useProduct';
import { useStoreContext }  from '../context/StoreContext';
import { formatCurrency }  from '../utils/helpers';
import { PRODUCT_CATEGORIES } from '../utils/constants';

const SORT_OPTS = [
  { value: 'newest',     label: 'Newest First' },
  { value: 'oldest',     label: 'Oldest First' },
  { value: 'price_high', label: 'Price: High → Low' },
  { value: 'price_low',  label: 'Price: Low → High' },
  { value: 'name_asc',   label: 'Name: A–Z' },
  { value: 'name_desc',  label: 'Name: Z–A' },
  { value: 'stock_low',  label: 'Low Stock First' },
];

const sortProducts = (list, sort) => {
  const s = [...list];
  switch (sort) {
    case 'price_high': return s.sort((a, b) => b.price - a.price);
    case 'price_low':  return s.sort((a, b) => a.price - b.price);
    case 'name_asc':   return s.sort((a, b) => a.name.localeCompare(b.name));
    case 'name_desc':  return s.sort((a, b) => b.name.localeCompare(a.name));
    case 'stock_low':  return s.sort((a, b) => (a.stockQuantity ?? a.stock ?? 0) - (b.stockQuantity ?? b.stock ?? 0));
    case 'oldest':     return s.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    default:           return s.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
};

const ProductList = () => {
  const navigate = useNavigate();
  const { storeId } = useStoreContext();
  const { products, loading, error, refetch, removeProduct, toggleStatus } = useProducts(storeId);

  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('all');
  const [status,   setStatus]   = useState('all');
  const [sort,     setSort]     = useState('newest');
  const [view,     setView]     = useState('grid');
  const [delId,    setDelId]    = useState(null);

  const filtered = useMemo(() => {
    let list = [...products];
    if (search)            list = list.filter((p) => `${p.name} ${p.sku} ${p.description}`.toLowerCase().includes(search.toLowerCase()));
    if (category !== 'all') list = list.filter((p) => p.category === category);
    if (status !== 'all')   list = list.filter((p) => (status === 'active') === (p.active !== false));
    return sortProducts(list, sort);
  }, [products, search, category, status, sort]);

  const counts = useMemo(() => ({
    all:      products.length,
    active:   products.filter((p) => p.active !== false).length,
    inactive: products.filter((p) => p.active === false).length,
  }), [products]);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Products</Typography>
          <Typography variant="body2" color="text.secondary">Manage your product catalogue</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={refetch} sx={{ borderRadius: 2 }}>Refresh</Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/products/new')}
            sx={{ borderRadius: 2, px: 3, fontWeight: 700 }}>
            Add Product
          </Button>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

      {/* Status Tabs */}
      <Paper sx={{ mb: 3, borderRadius: 2 }}>
        <Tabs value={status} onChange={(_, v) => setStatus(v)}
          sx={{ '& .MuiTab-root': { textTransform: 'none', fontWeight: 500 } }}>
          {[
            { val: 'all',      label: 'All',      count: counts.all },
            { val: 'active',   label: 'Active',   count: counts.active,   color: 'success' },
            { val: 'inactive', label: 'Inactive', count: counts.inactive },
          ].map(({ val, label, count, color }) => (
            <Tab key={val} value={val} label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {label}
                <Chip label={count} size="small" color={color || 'default'} sx={{ height: 20, fontSize: '0.7rem' }} />
              </Box>
            } />
          ))}
        </Tabs>
      </Paper>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <SearchBar value={search} onChange={setSearch} placeholder="Search by name, SKU…" />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField select fullWidth size="small" label="Category" value={category}
              onChange={(e) => setCategory(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
              <MenuItem value="all">All Categories</MenuItem>
              {PRODUCT_CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField select fullWidth size="small" label="Sort By" value={sort}
              onChange={(e) => setSort(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
              {SORT_OPTS.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={2}>
            <ToggleButtonGroup value={view} exclusive onChange={(_, v) => v && setView(v)} size="small" fullWidth>
              <ToggleButton value="grid"><GridViewIcon /></ToggleButton>
              <ToggleButton value="list"><ViewListIcon /></ToggleButton>
            </ToggleButtonGroup>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {filtered.length} of {products.length} products
      </Typography>

      {/* Content */}
      {loading ? (
        <Grid container spacing={3}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
              <Skeleton variant="rectangular" height={320} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      ) : filtered.length === 0 ? (
        <EmptyState title="No products found" description="Try adjusting your filters or add a new product."
          actionLabel="Add Product" onAction={() => navigate('/products/new')} />
      ) : view === 'grid' ? (
        <Grid container spacing={3}>
          {filtered.map((p) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={p.id}>
              <ProductCard product={p}
                onEdit={(id) => navigate(`/products/edit/${id}`)}
                onDelete={(id) => setDelId(id)}
                onToggle={toggleStatus} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                {['Product', 'SKU', 'Category', 'Price', 'Stock', 'Status', ''].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((p) => {
                const isActive = p.active !== false;
                const stock = p.stockQuantity ?? p.stock ?? 0;
                return (
                  <TableRow key={p.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar src={p.imageUrl || p.images?.[0]} variant="rounded" sx={{ width: 46, height: 46 }} />
                        <Box>
                          <Typography variant="body2" fontWeight={700}>{p.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{p.description?.slice(0, 40)}…</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell><Typography variant="body2" color="text.secondary">{p.sku}</Typography></TableCell>
                    <TableCell><Chip label={p.category} size="small" variant="outlined" /></TableCell>
                    <TableCell><Typography variant="body2" fontWeight={700}>{formatCurrency(p.price)}</Typography></TableCell>
                    <TableCell>
                      <Typography variant="body2" color={stock < 20 ? 'error.main' : 'text.primary'} fontWeight={stock < 20 ? 700 : 400}>
                        {stock}
                      </Typography>
                    </TableCell>
                    <TableCell><Chip label={isActive ? 'Active' : 'Inactive'} size="small" color={isActive ? 'success' : 'default'} /></TableCell>
                    <TableCell>
                      <Tooltip title="Edit"><IconButton size="small" onClick={() => navigate(`/products/edit/${p.id}`)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title={isActive ? 'Deactivate' : 'Activate'}>
                        <IconButton size="small" onClick={() => toggleStatus(p.id)}>
                          {isActive ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => setDelId(p.id)}><DeleteIcon fontSize="small" /></IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ConfirmDialog
        open={Boolean(delId)}
        title="Delete Product"
        message="This action cannot be undone. The product will be permanently removed."
        confirmText="Delete"
        onConfirm={async () => { await removeProduct(delId); setDelId(null); }}
        onCancel={() => setDelId(null)}
      />
    </Box>
  );
};

export default ProductList;