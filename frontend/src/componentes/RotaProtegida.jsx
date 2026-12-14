import { Navigate, useLocation } from 'react-router-dom';

function RotaProtegida({ children }) {
  const location = useLocation();

  const token = sessionStorage.getItem('token');
  const usuario = sessionStorage.getItem('usuario');

  // Verifica se existe uma sessão no navegador
  if (!token || !usuario) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location,
          aviso: location.pathname === '/cadastro'
            ? 'Para divulgar seu negócio, entre na sua conta ou cadastre-se primeiro.'
            : 'Entre na sua conta para acessar esta página.',
        }}
        replace
      />
    );
  }

  return children;
}

export default RotaProtegida;
