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
  Fade,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Storefront,
  ShoppingBag,
  TwoWheeler,
} from "@mui/icons-material";

const ROLES = [
  { value: "customer", label: "Customer", icon: <ShoppingBag fontSize="small" />, color: "#2563EB" },
  { value: "store_owner", label: "Store Owner", icon: <Storefront fontSize="small" />, color: "#D97706" },
  { value: "delivery_boy", label: "Delivery", icon: <TwoWheeler fontSize="small" />, color: "#059669" },
];

// Each role needs slightly different data at signup — store owners need a
// store name to create their storefront, delivery staff need a vehicle
// number for dispatch. Keeping this as data (not JSX branching everywhere)
// keeps the form body easy to scan.
const ROLE_FIELDS = {
  customer: [{ name: "address", label: "Delivery Address", required: false }],
  store_owner: [{ name: "storeName", label: "Store Name", required: true }],
  delivery_boy: [{ name: "vehicleNumber", label: "Vehicle Number", required: true }],
};

const baseForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  address: "",
  storeName: "",
  vehicleNumber: "",
};

export default function RegisterPage({ onRegisterSuccess, onNavigateToLogin }) {
  const [role, setRole] = useState("customer");
  const [form, setForm] = useState(baseForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const activeRole = ROLES.find((r) => r.value === role);
  const extraFields = ROLE_FIELDS[role];

  const handleRoleChange = (_event, newRole) => {
    if (newRole !== null) setRole(newRole);
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Name is required";
    if (!form.email.trim()) next.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) next.email = "Enter a valid email";
    if (!form.phone.trim()) next.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phone.trim())) next.phone = "Enter a 10-digit number";
    if (!form.password) next.password = "Password is required";
    else if (form.password.length < 6) next.password = "At least 6 characters";
    if (form.confirmPassword !== form.password) next.confirmPassword = "Passwords don't match";

    extraFields.forEach((f) => {
      if (f.required && !form[f.name].trim()) next[f.name] = `${f.label} is required`;
    });

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    if (!validate()) return;

    setLoading(true);
    try {
      // Only send fields relevant to the chosen role, plus the shared ones.
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role,
        ...Object.fromEntries(extraFields.map((f) => [f.name, form[f.name]])),
      };

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Registration failed");
      }

      onRegisterSuccess?.(data.user);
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
        py: 4,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 460,
          p: 4,
          borderRadius: 3,
          border: "1px solid #E5E2DA",
          borderTop: `4px solid ${activeRole.color}`,
          transition: "border-top-color 200ms ease",
        }}
      >
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Create your account
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Join as a {activeRole.label.toLowerCase()}
        </Typography>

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
            label="Full Name"
            fullWidth
            margin="normal"
            value={form.name}
            onChange={handleChange("name")}
            error={!!errors.name}
            helperText={errors.name}
            autoComplete="name"
          />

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
            label="Phone Number"
            fullWidth
            margin="normal"
            value={form.phone}
            onChange={handleChange("phone")}
            error={!!errors.phone}
            helperText={errors.phone}
            autoComplete="tel"
          />

          {/* Role-specific fields fade in/out as the toggle changes */}
          <Fade in key={role}>
            <Box>
              {extraFields.map((f) => (
                <TextField
                  key={f.name}
                  label={f.label + (f.required ? "" : " (optional)")}
                  fullWidth
                  margin="normal"
                  value={form[f.name]}
                  onChange={handleChange(f.name)}
                  error={!!errors[f.name]}
                  helperText={errors[f.name]}
                />
              ))}
            </Box>
          </Fade>

          <TextField
            label="Password"
            type={showPassword ? "text" : "password"}
            fullWidth
            margin="normal"
            value={form.password}
            onChange={handleChange("password")}
            error={!!errors.password}
            helperText={errors.password}
            autoComplete="new-password"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword((s) => !s)} edge="end" size="small">
                    {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Confirm Password"
            type={showConfirm ? "text" : "password"}
            fullWidth
            margin="normal"
            value={form.confirmPassword}
            onChange={handleChange("confirmPassword")}
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword}
            autoComplete="new-password"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowConfirm((s) => !s)} edge="end" size="small">
                    {showConfirm ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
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
            {loading ? <CircularProgress size={22} color="inherit" /> : "Create account"}
          </Button>
        </Box>

        <Typography variant="body2" sx={{ mt: 3, textAlign: "center" }}>
          Already have an account?{" "}
          <MuiLink component="button" type="button" onClick={onNavigateToLogin} underline="hover">
            Sign in
          </MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
}
