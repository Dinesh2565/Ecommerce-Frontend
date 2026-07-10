import React from 'react';
import { Card, CardContent, Typography, Box, Avatar, Skeleton } from '@mui/material';
import TrendingUpIcon   from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

const StatCard = ({ title, value, icon, color = 'primary', trend, trendValue, loading }) => {
  if (loading) {
    return (
      <Card sx={{ borderRadius: 3, p: 2 }}>
        <Skeleton variant="text" width="60%" height={24} />
        <Skeleton variant="text" width="40%" height={48} sx={{ my: 0.5 }} />
        <Skeleton variant="text" width="50%" height={20} />
      </Card>
    );
  }

  return (
    <Card sx={{
      borderRadius: 3,
      boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
      transition: 'transform .2s, box-shadow .2s',
      '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 6px 20px rgba(0,0,0,0.12)' },
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" fontWeight={500} gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight={700}>{value}</Typography>
            {trendValue && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                {trend === 'up'
                  ? <TrendingUpIcon sx={{ fontSize: 17, color: 'success.main' }} />
                  : <TrendingDownIcon sx={{ fontSize: 17, color: 'error.main' }} />}
                <Typography variant="caption" color={trend === 'up' ? 'success.main' : 'error.main'} fontWeight={600}>
                  {trendValue}
                </Typography>
                <Typography variant="caption" color="text.disabled">vs last month</Typography>
              </Box>
            )}
          </Box>
          <Avatar sx={{ bgcolor: `${color}.lighter`, color: `${color}.main`, width: 52, height: 52 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
};

export default StatCard;