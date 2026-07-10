import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogContentText,
  DialogActions, Button, TextField, Box,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

const ConfirmDialog = ({
  open, title, message, confirmText = 'Confirm', cancelText = 'Cancel',
  confirmColor = 'error', onConfirm, onCancel, requireReason = false,
  reasonLabel = 'Reason (optional)',
}) => {
  const [reason, setReason] = useState('');

  const handleConfirm = () => {
    onConfirm(requireReason ? reason : undefined);
    setReason('');
  };
  const handleCancel = () => { setReason(''); onCancel(); };

  return (
    <Dialog open={open} onClose={handleCancel} maxWidth="xs" fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningAmberIcon color="warning" />
          {title}
        </Box>
      </DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: requireReason ? 2 : 0 }}>{message}</DialogContentText>
        {requireReason && (
          <TextField
            fullWidth size="small" label={reasonLabel}
            value={reason} onChange={(e) => setReason(e.target.value)}
            multiline rows={2}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          />
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={handleCancel} variant="outlined" sx={{ borderRadius: 2 }}>{cancelText}</Button>
        <Button onClick={handleConfirm} variant="contained" color={confirmColor} sx={{ borderRadius: 2 }}>{confirmText}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;