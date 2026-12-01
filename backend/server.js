import express from "express";
import cors from "cors";
import usuarioRoutes from "./src/routes/usuario.routes.js";
import authRoutes from "./src/routes/auth.routes.js";
import { rotaNaoEncontrada, tratarErros } from "./src/middlewares/erros.js";
import pool from "./src/database/connection.js";

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/aluno", (req, res) => {
  res.status(200).json({
    nome: "Adriano Alencar Rolim",
    curso: "Análise e Desenvolvimento de Sistemas",
    matricula: "2525050068",
  });
});

app.get("/aluno/:matricula", (req, res) => {
  const { matricula } = req.params;
  res.status(200).json({ matricula });
});

app.use("/usuarios", usuarioRoutes);
app.use("/auth", authRoutes);

app.use(rotaNaoEncontrada);
app.use(tratarErros);

try {
  await pool.query("SELECT 1");
} catch (err) {
  console.error(`Não foi possível conectar ao MySQL: ${err.message}`);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
