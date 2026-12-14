import { Routes, Route } from 'react-router-dom';
import Cabecalho from './componentes/Cabecalho';
import RotaProtegida from './componentes/RotaProtegida';
import PaginaInicial from './paginas/PaginaInicial';
import ExplorarNegocios from './paginas/ExplorarNegocios';
import CadastroNegocio from './paginas/CadastroNegocio';
import CadastroUsuario from './paginas/CadastroUsuario';
import LoginUsuario from './paginas/LoginUsuario';
import RecuperarSenha from './paginas/RecuperarSenha';
import RedefinirSenha from './paginas/RedefinirSenha';
import PainelEmpreendedor from './paginas/PainelEmpreendedor';
import MeusNegocios from './paginas/MeusNegocios';
import ProdutosServicos from './paginas/ProdutosServicos';
import VitrineNegocio from './paginas/VitrineNegocio';
import MinhaConta from './paginas/MinhaConta';

import './App.css';

function App() {
  return (
    <div className="aplicacao">
      <Cabecalho />

      <main className="conteudo-principal">
        <Routes>
          {/* Página inicial */}
          <Route
            path="/"
            element={<PaginaInicial />}
          />

          {/* Explorar negócios */}
          <Route
            path="/negocios"
            element={<ExplorarNegocios />}
          />

          {/* Cadastro de negócio — exige login */}
          <Route
            path="/cadastro"
            element={
              <RotaProtegida>
                <CadastroNegocio />
              </RotaProtegida>
            }
          />

          {/* Cadastro de usuário */}
          <Route
            path="/cadastro-usuario"
            element={<CadastroUsuario />}
          />

          {/* Login */}
          <Route
            path="/login"
            element={<LoginUsuario />}
          />

          {/* Recuperação de senha */}
          <Route
            path="/recuperar-senha"
            element={<RecuperarSenha />}
          />

          {/* Redefinição de senha */}
          <Route
            path="/redefinir-senha"
            element={<RedefinirSenha />}
          />

          {/* Painel do empreendedor — exige login */}
          <Route
            path="/painel"
            element={
              <RotaProtegida>
                <PainelEmpreendedor />
              </RotaProtegida>
            }
          />

          {/* Meus negócios — exige login */}
          <Route
            path="/meus-negocios"
            element={
              <RotaProtegida>
                <MeusNegocios />
              </RotaProtegida>
            }
          />

          {/* Vitrine pública de cada negócio */}
          <Route
            path="/negocios/:id"
            element={<VitrineNegocio />}
          />

          {/* Minha conta — exige login */}
          <Route
            path="/minha-conta"
            element={
            <RotaProtegida>
              <MinhaConta />
              </RotaProtegida>
            }
          />

          {/* Produtos e serviços — exige login */}
          <Route
            path="/produtos-servicos"
            element={
              <RotaProtegida>
                <ProdutosServicos />
              </RotaProtegida>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
