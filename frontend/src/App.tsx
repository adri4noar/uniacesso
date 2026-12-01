import { Routes, Route, Navigate } from "react-router";
import Login from "./pages/Login.tsx";
import Cadastro from "./pages/Cadastro.tsx";
import Usuarios from "./pages/Usuarios.tsx";
import NaoEncontrada from "./pages/NaoEncontrada.tsx";
import { RotaProtegida } from "./components/RotaProtegida.tsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route
        path="/usuarios"
        element={
          <RotaProtegida>
            <Usuarios />
          </RotaProtegida>
        }
      />
      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  );
}
