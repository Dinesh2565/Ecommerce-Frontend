import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, TextField, Button,
  Grid, MenuItem, Switch, FormControlLabel, Chip,
  InputAdornment, Divider, IconButton, Alert, CircularProgress,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon      from '@mui/icons-material/Save';
import AddIcon       from '@mui/icons-material/Add';
import { PRODUCT_CATEGORIES } from '../utils/constants';
import { useProducts }        from '../customHooks/useProduct';
import { useStoreContext }     from '../context/StoreContext';
import { getProductById }      from '../utils/api/PoductApi';

const BLANK = {
  name: '', description: '', price: '', comparePrice: '',
  category: '', sku: '', stockQuantity: '', weight: '',
  imageUrl: '', active: true, tags: [], storeId: '',
};

const ProductForm = () => {
  const navigate        = useNavigate();
  const { id }          = useParams();
  const { storeId }     = useStoreContext();
  const { addProduct, editProduct } = useProducts(storeId);

  const isEditing = Boolean(id);
  const [form, setForm]     = useState({ ...BLANK, storeId });
  const [tagInput, setTag]  = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [fetching, setFetching] = useState(false);

  // Load existing product for edit
  useEffect(() => {
    if (!isEditing) return;
    (async () => {
      try {
        setFetching(true);
        const res = await getProductById(id);
        const p = res.data?.data ?? res.data;
        setForm({
          ...BLANK,
          ...p,
          price:         String(p.price ?? ''),
          comparePrice:  String(p.comparePrice ?? ''),
          stockQuantity: String(p.stockQuantity ?? p.stock ?? ''),
          tags:          p.tags ?? [],
        });
      } catch {
        navigate('/products');
      } finally {
        setFetching(false);
      }
    })();
  }, [id, isEditing, navigate]);

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim())        e.name        = 'Name is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.price || isNaN(form.price) || parseFloat(form.price) <= 0)
                                  e.price       = 'Valid price required';
    if (!form.category)           e.category    = 'Category required';
    if (!form.sku.trim())         e.sku         = 'SKU is required';
    if (form.stockQuantity === '' || isNaN(form.stockQuantity) || parseInt(form.stockQuantity) < 0)
                                  e.stockQuantity = 'Valid stock required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    const payload = {
      ...form,
      price:         parseFloat(form.price),
      comparePrice:  form.comparePrice ? parseFloat(form.comparePrice) : null,
      stockQuantity: parseInt(form.stockQuantity),
      storeId,
    };

    const result = isEditing
      ? await editProduct(id, payload)
      : await addProduct(payload);

    setSaving(false);
    if (result.success) navigate('/products');
  };

  if (fetching) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
      <CircularProgress />
    </Box>
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <IconButton onClick={() => navigate('/products')}><ArrowBackIcon /></IconButton>
        <Box>
          <Typography variant="h4" fontWeight={800}>{isEditing ? 'Edit Product' : 'Add Product'}</Typography>
          <Typography variant="body2" color="text.secondary">
            {isEditing ? 'Update product details' : 'Fill in the form to create a new product'}
          </Typography>
        </Box>
      </Box>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* ── Left Column ── */}
          <Grid item xs={12} md={8}>
            {/* Basic Info */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', mb: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Basic Information</Typography>
                <Divider sx={{ mb: 2.5 }} />
                <Grid container spacing={2.5}>
                  <Grid item xs={12}>
                    <TextField fullWidth label="Product Name *" value={form.name}
                      onChange={(e) => set('name', e.target.value)}
                      error={Boolean(errors.name)} helperText={errors.name}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth multiline rows={4} label="Description *" value={form.description}
                      onChange={(e) => set('description', e.target.value)}
                      error={Boolean(errors.description)} helperText={errors.description}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth label="Image URL" value={form.imageUrl}
                      onChange={(e) => set('imageUrl', e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', mb: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Pricing</Typography>
                <Divider sx={{ mb: 2.5 }} />
                <Grid container spacing={2.5}>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Price *" type="number" value={form.price}
                      onChange={(e) => set('price', e.target.value)}
                      error={Boolean(errors.price)} helperText={errors.price}
                      InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Compare Price" type="number" value={form.comparePrice}
                      onChange={(e) => set('comparePrice', e.target.value)}
                      InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                      helperText="Original / strike-through price"
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Tags</Typography>
                <Divider sx={{ mb: 2.5 }} />
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField fullWidth size="small" label="Add tag" value={tagInput}
                    onChange={(e) => setTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const t = tagInput.trim().toLowerCase();
                        if (t && !form.tags.includes(t)) set('tags', [...form.tags, t]);
                        setTag('');
                      }
                    }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                  <Button variant="outlined" onClick={() => {
                    const t = tagInput.trim().toLowerCase();
                    if (t && !form.tags.includes(t)) set('tags', [...form.tags, t]);
                    setTag('');
                  }} sx={{ borderRadius: 2, px: 2 }}>Add</Button>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {form.tags.length === 0
                    ? <Typography variant="body2" color="text.disabled">No tags yet</Typography>
                    : form.tags.map((t) => (
                      <Chip key={t} label={t} size="small" color="primary" variant="outlined"
                        onDelete={() => set('tags', form.tags.filter((x) => x !== t))} />
                    ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* ── Right Column ── */}
          <Grid item xs={12} md={4}>
            {/* Status */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', mb: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Status</Typography>
                <Divider sx={{ mb: 2 }} />
                <FormControlLabel
                  control={<Switch checked={form.active} onChange={(e) => set('active', e.target.checked)} color="success" />}
                  label={form.active ? 'Active' : 'Inactive'} />
                <Alert severity={form.active ? 'success' : 'warning'} sx={{ mt: 1.5, borderRadius: 2 }}>
                  {form.active ? 'Visible to customers' : 'Hidden from customers'}
                </Alert>
              </CardContent>
            </Card>

            {/* Organisation */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', mb: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Organisation</Typography>
                <Divider sx={{ mb: 2.5 }} />
                <Grid container spacing={2.5}>
                  <Grid item xs={12}>
                    <TextField select fullWidth label="Category *" value={form.category}
                      onChange={(e) => set('category', e.target.value)}
                      error={Boolean(errors.category)} helperText={errors.category}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
                      {PRODUCT_CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                    </TextField>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth label="SKU *" value={form.sku}
                      onChange={(e) => set('sku', e.target.value)}
                      error={Boolean(errors.sku)} helperText={errors.sku}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Inventory */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', mb: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Inventory</Typography>
                <Divider sx={{ mb: 2.5 }} />
                <Grid container spacing={2.5}>
                  <Grid item xs={12}>
                    <TextField fullWidth label="Stock Quantity *" type="number" value={form.stockQuantity}
                      onChange={(e) => set('stockQuantity', e.target.value)}
                      error={Boolean(errors.stockQuantity)} helperText={errors.stockQuantity}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth label="Weight" value={form.weight}
                      onChange={(e) => set('weight', e.target.value)}
                      placeholder="e.g. 0.5 kg"
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Actions */}
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button fullWidth variant="outlined" onClick={() => navigate('/products')} sx={{ borderRadius: 2, py: 1.5 }}>
                Cancel
              </Button>
              <Button fullWidth variant="contained" type="submit" startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
                disabled={saving} sx={{ borderRadius: 2, py: 1.5 }}>
                {saving ? 'Saving…' : isEditing ? 'Update' : 'Create'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default ProductForm;