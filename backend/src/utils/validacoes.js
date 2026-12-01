const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function somenteDigitos(valor) {
  return valor.replace(/\D/g, "");
}

export function cpfValido(cpf) {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;

  const digito = (qtd) => {
    let soma = 0;
    for (let i = 0; i < qtd; i++) {
      soma += Number(cpf[i]) * (qtd + 1 - i);
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };

  return digito(9) === Number(cpf[9]) && digito(10) === Number(cpf[10]);
}

export function validarUsuario({ nome, email, senha, cpf }) {
  const campos = [nome, email, senha, cpf];
  if (campos.some((v) => v !== undefined && typeof v !== "string")) {
    return "Os campos devem ser texto";
  }

  if (nome !== undefined) {
    const tamanho = nome.trim().length;
    if (tamanho < 3 || tamanho > 120) return "Nome deve ter entre 3 e 120 caracteres";
  }

  if (email !== undefined) {
    if (email.length > 160 || !FORMATO_EMAIL.test(email.trim())) return "E-mail inválido";
  }

  if (senha !== undefined) {
    if (senha.length < 8) return "Senha deve ter no mínimo 8 caracteres";
    if (Buffer.byteLength(senha) > 72) return "Senha muito longa";
  }

  if (cpf !== undefined && !cpfValido(somenteDigitos(cpf))) {
    return "CPF inválido";
  }

  return null;
}
