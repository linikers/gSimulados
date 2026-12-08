import { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Container,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Link,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useToast } from "../../store/useToast";
import { useAuth } from "../../hooks/useAuth";
import { LEGAL_DOCUMENT_VERSION } from "@gsimulados/shared";

export function RegisterPage() {
  const { showToast } = useToast();
  const { signed } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "aluno",
    escolaId: "",
    acceptedTerms: false,
    acceptedPrivacy: false,
    legalVersion: LEGAL_DOCUMENT_VERSION,
  });
  const [schools, setSchools] = useState<{ _id: string; nomeEscola: string }[]>(
    []
  );

  useEffect(() => {
    if (formData.role === "aluno") {
      api
        .get("/schools")
        .then((res) => setSchools(res.data))
        .catch((err) => console.error("Erro ao carregar escolas", err));
    }
  }, [formData.role]);

  const navigate = useNavigate();

  // Já logado não precisa ver o cadastro.
  useEffect(() => {
    if (signed) navigate("/dashboard", { replace: true });
  }, [signed, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/auth/register", formData);
      showToast("Cadastro realizado com sucesso!", "success");
      navigate("/");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      const msg = error.response?.data?.error || "Erro ao cadastrar";
      showToast(msg, "error");
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Paper
        elevation={3}
        sx={{
          mt: 8,
          p: 4,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Typography component="h1" variant="h5">
          Cadastro
        </Typography>
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            label="Nome"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            label="Email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />
          <TextField
            margin="normal"
            required
            fullWidth
            label="Senha"
            type="password"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
          />

          <FormControl fullWidth margin="normal">
            <InputLabel>Perfil</InputLabel>
            <Select
              value={formData.role}
              label="Perfil"
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
            >
              <MenuItem value="aluno">Aluno</MenuItem>
              <MenuItem value="escola">Escola</MenuItem>
            </Select>
          </FormControl>

          {formData.role === "aluno" && (
            <FormControl fullWidth margin="normal">
              <InputLabel>Selecione sua Escola</InputLabel>
              <Select
                value={formData.escolaId}
                label="Selecione sua Escola"
                onChange={(e) =>
                  setFormData({ ...formData, escolaId: e.target.value })
                }
              >
                {schools.map((school) => (
                  <MenuItem key={school._id} value={school._id}>
                    {school.nomeEscola || "Escola sem nome"}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          <FormControlLabel
            control={
              <Checkbox
                checked={formData.acceptedTerms}
                onChange={(e) =>
                  setFormData({ ...formData, acceptedTerms: e.target.checked })
                }
                required
              />
            }
            label={
              <span>
                Li e aceito os <Link href="/termos">Termos de Uso</Link>.
              </span>
            }
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={formData.acceptedPrivacy}
                onChange={(e) =>
                  setFormData({ ...formData, acceptedPrivacy: e.target.checked })
                }
                required
              />
            }
            label={
              <span>
                Li e aceito a <Link href="/privacidade">Política de Privacidade</Link>.
              </span>
            }
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            Cadastrar
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
