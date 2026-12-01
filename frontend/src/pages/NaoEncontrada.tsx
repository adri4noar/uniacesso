import { Link } from "react-router";

export default function NaoEncontrada() {
  return (
    <main className="pagina-simples">
      <h1>404</h1>
      <p>Essa página não existe.</p>
      <Link to="/login">Voltar para o login</Link>
    </main>
  );
}
