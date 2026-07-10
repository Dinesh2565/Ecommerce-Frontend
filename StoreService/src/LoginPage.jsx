import { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
  Link as MuiLink,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Storefront,
  ShoppingBag,
  TwoWheeler,
} from "@mui/icons-material";

// Role config drives both the UI (icon/label) and the redirect after login.
// Keep this in one place so LoginPage and RegisterPage never drift apart.
const ROLES = [
  { value: "customer", label: "Customer", icon: <ShoppingBag fontSize="small" />, color: "#2563EB" },
  { value: "store_owner", label: "Store Owner", icon: <Storefront fontSize="small" />, color: "#D97706" },
  { value: "delivery_boy", label: "Delivery", icon: <TwoWheeler fontSize="small" />, color: "#059669" },
];

const initialForm = { email: "", password: "" };

export default function LoginPage({ onLoginSuccess, onNavigateToRegister }) {
  const [role, setRole] = useState("customer");
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const activeRole = ROLES.find((r) => r.value === role);

  const handleRoleChange = (_event, newRole) => {
    // ToggleButtonGroup passes null if the same button is clicked again —
    // guard against deselecting, we always want exactly one role active.
    if (newRole !== null) setRole(newRole);
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    // Clear that field's error as soon as the user starts fixing it.
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) next.email = "Enter a valid email";
    if (!form.password) next.password = "Password is required";
    else if (form.password.length < 6) next.password = "At least 6 characters";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, role }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Invalid email or password");
      }

      // Backend should return { token, user: { role, ... } }
      // Storing role-scoped token lets you branch dashboards without
      // re-decoding the JWT everywhere.
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);

      onLoginSuccess?.(data.user);
    } catch (err) {
      setApiError(err.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#F8F7F4",
        px: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 420,
          p: 4,
          borderRadius: 3,
          border: "1px solid #E5E2DA",
          borderTop: `4px solid ${activeRole.color}`,
          transition: "border-top-color 200ms ease",
        }}
      >
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Welcome back
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Sign in to continue as {activeRole.label.toLowerCase()}
        </Typography>

        {/* Role selector — the whole form re-themes around whichever role is active */}
        <ToggleButtonGroup
          value={role}
          exclusive
          onChange={handleRoleChange}
          fullWidth
          sx={{ mb: 3 }}
        >
          {ROLES.map((r) => (
            <ToggleButton
              key={r.value}
              value={r.value}
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 0.5,
                py: 1.2,
                textTransform: "none",
                fontSize: 12,
                "&.Mui-selected": {
                  bgcolor: `${r.color}1A`,
                  color: r.color,
                  borderColor: r.color,
                  "&:hover": { bgcolor: `${r.color}26` },
                },
              }}
            >
              {r.icon}
              {r.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        {apiError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {apiError}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            label="Email"
            type="email"
            fullWidth
            margin="normal"
            value={form.email}
            onChange={handleChange("email")}
            error={!!errors.email}
            helperText={errors.email}
            autoComplete="email"
          />

          <TextField
            label="Password"
            type={showPassword ? "text" : "password"}
            fullWidth
            margin="normal"
            value={form.password}
            onChange={handleChange("password")}
            error={!!errors.password}
            helperText={errors.password}
            autoComplete="current-password"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((s) => !s)}
                    edge="end"
                    size="small"
                  >
                    {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={loading}
            sx={{
              mt: 2,
              py: 1.2,
              bgcolor: activeRole.color,
              textTransform: "none",
              fontWeight: 600,
              "&:hover": { bgcolor: activeRole.color, opacity: 0.9 },
            }}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : "Sign in"}
          </Button>
        </Box>

        <Typography variant="body2" sx={{ mt: 3, textAlign: "center" }}>
          Don't have an account?{" "}
          <MuiLink
            component="button"
            type="button"
            onClick={onNavigateToRegister}
            underline="hover"
          >
            Create one
          </MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
}
