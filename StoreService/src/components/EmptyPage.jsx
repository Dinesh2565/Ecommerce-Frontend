import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import InboxIcon from '@mui/icons-material/Inbox';

const EmptyState = ({ icon: Icon = InboxIcon, title = 'Nothing here', description = '', actionLabel, onAction }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 10, gap: 2 }}>
    <Icon sx={{ fontSize: 80, color: 'text.disabled' }} />
    <Typography variant="h6" color="text.secondary">{title}</Typography>
    {description && <Typography variant="body2" color="text.disabled" textAlign="center" maxWidth={400}>{description}</Typography>}
    {actionLabel && <Button variant="contained" onClick={onAction} sx={{ mt: 1, borderRadius: 2 }}>{actionLabel}</Button>}
  </Box>
);

export default EmptyState;