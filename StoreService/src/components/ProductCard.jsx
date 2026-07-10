import React, { useState } from 'react';
import {
  Card, CardMedia, CardContent, Typography, Box, Chip,
  IconButton, Menu, MenuItem, ListItemIcon, ListItemText, Tooltip,
} from '@mui/material';
import MoreVertIcon       from '@mui/icons-material/MoreVert';
import EditIcon           from '@mui/icons-material/Edit';
import DeleteIcon         from '@mui/icons-material/Delete';
import VisibilityIcon     from '@mui/icons-material/Visibility';
import VisibilityOffIcon  from '@mui/icons-material/VisibilityOff';
import InventoryIcon      from '@mui/icons-material/Inventory';
import { formatCurrency, truncate } from '../utils/helpers';

const ProductCard = ({ product, onEdit, onDelete, onToggle }) => {
  const [anchor, setAnchor] = useState(null);

  const discount =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
      : 0;

  const isActive = product.active !== false; // default true if field absent

  return (
    <Card sx={{
      borderRadius: 3,
      boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
      opacity: isActive ? 1 : 0.65,
      transition: 'transform .2s, box-shadow .2s',
      position: 'relative',
      '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 8px 24px rgba(0,0,0,0.14)' },
    }}>
      {/* Badges */}
      <Box sx={{ position: 'absolute', top: 10, left: 10, zIndex: 1, display: 'flex', gap: 0.5 }}>
        <Chip label={isActive ? 'Active' : 'Inactive'} size="small"
          color={isActive ? 'success' : 'default'} sx={{ fontWeight: 600, fontSize: '0.68rem' }} />
        {discount > 0 && (
          <Chip label={`-${discount}%`} size="small" color="error" sx={{ fontWeight: 600, fontSize: '0.68rem' }} />
        )}
      </Box>

      {/* 3-dot menu */}
      <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 1 }}>
        <IconButton size="small" onClick={(e) => setAnchor(e.currentTarget)}
          sx={{ bgcolor: 'background.paper', boxShadow: 1, '&:hover': { bgcolor: 'background.paper' } }}>
          <MoreVertIcon fontSize="small" />
        </IconButton>
      </Box>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}
        PaperProps={{ sx: { borderRadius: 2, minWidth: 170 } }}>
        <MenuItem onClick={() => { setAnchor(null); onEdit(product.id); }}>
          <ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { setAnchor(null); onToggle(product.id); }}>
          <ListItemIcon>
            {isActive ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
          </ListItemIcon>
          <ListItemText>{isActive ? 'Deactivate' : 'Activate'}</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { setAnchor(null); onDelete(product.id); }} sx={{ color: 'error.main' }}>
          <ListItemIcon><DeleteIcon fontSize="small" color="error" /></ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>

      <CardMedia component="img" height="190"
        image={product.imageUrl || product.images?.[0] || `https://placehold.co/300x200?text=${encodeURIComponent(product.name)}`}
        alt={product.name} sx={{ objectFit: 'cover' }} />

      <CardContent sx={{ p: 2.5 }}>
        <Tooltip title={product.name}>
          <Typography variant="subtitle1" fontWeight={700} noWrap>{product.name}</Typography>
        </Tooltip>
        <Chip label={product.category} size="small" variant="outlined" sx={{ mt: 0.5, mb: 1, fontSize: '0.68rem', height: 22 }} />
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 38,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {product.description}
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <Box>
            <Typography variant="h6" fontWeight={700} color="primary">{formatCurrency(product.price)}</Typography>
            {product.comparePrice > product.price && (
              <Typography variant="caption" color="text.disabled" sx={{ textDecoration: 'line-through' }}>
                {formatCurrency(product.comparePrice)}
              </Typography>
            )}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <InventoryIcon sx={{ fontSize: 15, color: (product.stockQuantity ?? product.stock ?? 0) < 20 ? 'error.main' : 'text.secondary' }} />
            <Typography variant="body2"
              color={(product.stockQuantity ?? product.stock ?? 0) < 20 ? 'error.main' : 'text.secondary'}
              fontWeight={(product.stockQuantity ?? product.stock ?? 0) < 20 ? 700 : 400}>
              {product.stockQuantity ?? product.stock ?? 0}
            </Typography>
          </Box>
        </Box>
        <Typography variant="caption" color="text.disabled" sx={{ mt: 1, display: 'block' }}>
          SKU: {product.sku || '–'}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default ProductCard;