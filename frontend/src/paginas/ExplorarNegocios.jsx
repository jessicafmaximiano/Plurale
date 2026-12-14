import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import './ExplorarNegocios.css';
import API_URL from '../servicos/api';
import { listarCategorias } from '../servicos/categoriaServico';

function normalizarLinkInstagram(valor) {
  if (!valor) return null;

  const link = valor.trim();

  if (/^https?:\/\//i.test(link)) {
    return link;
  }

  const usuario = link.replace(/^@/, '').replace(/\/+$/, '');

  return `https://www.instagram.com/${usuario}/`;
}

function normalizarLinkSite(valor) {
  if (!valor) return null;

  const link = valor.trim();

  return /^https?:\/\//i.test(link)
    ? link
    : `https://${link}`;
}

function montarLinkWhatsApp(telefone) {
  if (!telefone) return null;

  let numero = telefone.replace(/\D/g, '');

  if (!numero.startsWith('55')) {
    numero = `55${numero}`;
  }

  return `https://wa.me/${numero}`;
}

// Monta a URL completa da imagem do negócio
function montarUrlImagem(imagemUrl) {
  if (!imagemUrl) return null;

  // Mantém imagens que já possuem endereço completo
  if (/^https?:\/\//i.test(imagemUrl)) {
    return imagemUrl;
  }

  // Remove /api do endereço base para acessar os arquivos
  const enderecoServidor = API_URL.replace(/\/api\/?$/, '');

  // Garante que o caminho comece com /
  const caminhoImagem = imagemUrl.startsWith('/')
    ? imagemUrl
    : `/${imagemUrl}`;

  return `${enderecoServidor}${caminhoImagem}`;
}

function ExplorarNegocios() {
  const [searchParams, setSearchParams] = useSearchParams();

  const categoriaDaUrl = searchParams.get('categoria') || '';

  const [negocios, setNegocios] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const [buscaDigitada, setBuscaDigitada] = useState('');
  const [buscaAplicada, setBuscaAplicada] = useState('');

  const [categoriaSelecionada, setCategoriaSelecionada] = useState(
    categoriaDaUrl
  );

  const [bairroSelecionado, setBairroSelecionado] = useState('');

  // Mantém o filtro sincronizado com a categoria recebida pela URL
  useEffect(() => {
    setCategoriaSelecionada(categoriaDaUrl);
  }, [categoriaDaUrl]);

  // Carrega os negócios e as categorias
  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      try {
        setCarregando(true);
        setErro('');

        const [respostaNegocios, dadosCategorias] = await Promise.all([
          fetch(`${API_URL}/negocios`),
          listarCategorias(),
        ]);

        if (!respostaNegocios.ok) {
          throw new Error('Não foi possível carregar os negócios.');
        }

        const dadosNegocios = await respostaNegocios.json();

        if (!Array.isArray(dadosNegocios)) {
          throw new Error('A resposta da API de negócios é inválida.');
        }

        if (!ativo) return;

        setNegocios(dadosNegocios);

        const categoriasAtivas = dadosCategorias
          .filter(categoria => categoria.ativa)
          .sort((a, b) => {
            const nomeA = a.nome.trim().toLocaleLowerCase('pt-BR');
            const nomeB = b.nome.trim().toLocaleLowerCase('pt-BR');

            if (nomeA === 'outros' && nomeB !== 'outros') return 1;
            if (nomeB === 'outros' && nomeA !== 'outros') return -1;

            return a.nome.localeCompare(b.nome, 'pt-BR');
          });

        setCategorias(categoriasAtivas);

      } catch (erro) {
        console.error('Erro ao carregar negócios:', erro);

        if (ativo) {
          setErro('Não foi possível carregar os negócios. Tente novamente.');
        }

      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarDados();

    return () => {
      ativo = false;
    };
  }, []);

  // Identifica os bairros existentes nos cadastros
  const bairros = useMemo(() => {
    return [...new Set(
      negocios
        .map(negocio => negocio.bairro?.trim())
        .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [negocios]);

  // Aplica os filtros
  const negociosFiltrados = useMemo(() => {
    return negocios.filter(negocio => {
      const termo = buscaAplicada.toLocaleLowerCase('pt-BR');

      const correspondeBusca =
        !termo ||
        negocio.nome?.toLocaleLowerCase('pt-BR').includes(termo) ||
        negocio.descricao?.toLocaleLowerCase('pt-BR').includes(termo) ||
        negocio.categoriaNome?.toLocaleLowerCase('pt-BR').includes(termo);

      const correspondeCategoria =
        !categoriaSelecionada ||
        String(negocio.categoriaId) === categoriaSelecionada;

      const correspondeBairro =
        !bairroSelecionado ||
        negocio.bairro === bairroSelecionado;

      return (
        correspondeBusca &&
        correspondeCategoria &&
        correspondeBairro
      );
    });
  }, [
    negocios,
    buscaAplicada,
    categoriaSelecionada,
    bairroSelecionado,
  ]);

  function realizarBusca(evento) {
    evento.preventDefault();
    setBuscaAplicada(buscaDigitada.trim());
  }

  // Atualiza a categoria selecionada e a URL
  function alterarCategoria(evento) {
    const novaCategoria = evento.target.value;

    setCategoriaSelecionada(novaCategoria);

    setSearchParams(
      novaCategoria
        ? { categoria: novaCategoria }
        : {}
    );
  }

  function limparFiltros() {
    setBuscaDigitada('');
    setBuscaAplicada('');
    setCategoriaSelecionada('');
    setBairroSelecionado('');
    setSearchParams({});
  }

  return (
    <main className="pagina-explorar">

      <section className="explorar-cabecalho">
        <div className="container">
          <span>DESCUBRA A SUA COMUNIDADE</span>

          <h1>Explore negócios incríveis.</h1>

          <p>
            Encontre pequenos negócios, produtos e serviços
            perto de você.
          </p>
        </div>
      </section>

      <section className="explorar-conteudo">
        <div className="container">

          <form
            className="explorar-filtros"
            onSubmit={realizarBusca}
          >
            <input
              type="text"
              value={buscaDigitada}
              onChange={evento => setBuscaDigitada(evento.target.value)}
              placeholder="O que você está procurando?"
              aria-label="Buscar negócios"
            />

            <select
              value={categoriaSelecionada}
              onChange={alterarCategoria}
              aria-label="Filtrar por categoria"
            >
              <option value="">Todas as categorias</option>

              {categorias.map(categoria => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nome}
                </option>
              ))}
            </select>

            <select
              value={bairroSelecionado}
              onChange={evento => setBairroSelecionado(evento.target.value)}
              aria-label="Filtrar por bairro"
            >
              <option value="">Todos os bairros</option>

              {bairros.map(bairro => (
                <option key={bairro} value={bairro}>
                  {bairro}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="botao botao-principal"
            >
              Buscar
            </button>

            <button
              type="button"
              className="botao-limpar-filtros"
              onClick={limparFiltros}
            >
              Limpar filtros
            </button>
          </form>

          <div className="explorar-listagem">

            <h2>Negócios disponíveis</h2>

            {carregando && (
              <p>Carregando negócios do Pluralê...</p>
            )}

            {erro && (
              <p className="mensagem-erro-explorar" role="alert">
                {erro}
              </p>
            )}

            {!carregando && !erro && (
              <>
                <p className="quantidade-negocios">
                  {negociosFiltrados.length === 1
                    ? '1 negócio encontrado'
                    : `${negociosFiltrados.length} negócios encontrados`}
                </p>

                {negociosFiltrados.length > 0 ? (
                  <div className="grade-negocios">

                    {negociosFiltrados.map(negocio => {
                      const imagem = montarUrlImagem(negocio.imagemUrl);

                      const linkInstagram = normalizarLinkInstagram(
                        negocio.instagram
                      );

                      const linkSite = normalizarLinkSite(
                        negocio.site
                      );

                      const linkWhatsApp = montarLinkWhatsApp(
                        negocio.telefone
                      );

                      return (
                        <article
                          className="card-negocio"
                          key={negocio.id}
                        >
                          {imagem ? (
                            <img
                              className="imagem-negocio"
                              src={imagem}
                              alt={`Imagem do negócio ${negocio.nome}`}
                              loading="lazy"
                            />
                          ) : (
                            <div className="imagem-negocio-placeholder">
                              <span>🏪</span>
                              <p>Conheça este negócio</p>
                            </div>
                          )}

                          <div className="conteudo-card-negocio">

                            <span className="categoria-negocio">
                              {negocio.categoriaNome}
                            </span>

                            <h3>{negocio.nome}</h3>

                            <p className="descricao-negocio">
                              {negocio.descricao}
                            </p>

                            <p className="localizacao-negocio">
                              <span>📍</span>
                              {negocio.bairro}, {negocio.cidade}
                            </p>

                            <Link
                              to={`/negocios/${negocio.id}`}
                              className="botao-vitrine-produtos"
                            >
                              Ver vitrine
                            </Link>

                            <div className="contatos-negocio">

                              {linkWhatsApp && (
                                <a
                                  href={linkWhatsApp}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  WhatsApp
                                </a>
                              )}

                              {linkInstagram && (
                                <a
                                  href={linkInstagram}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Instagram
                                </a>
                              )}

                              {linkSite && (
                                <a
                                  href={linkSite}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Site
                                </a>
                              )}

                            </div>

                          </div>
                        </article>
                      );
                    })}

                  </div>
                ) : (
                  <div className="nenhum-negocio">
                    <h3>Nenhum negócio encontrado.</h3>

                    <p>
                      Experimente alterar os filtros ou pesquisar
                      por outro termo.
                    </p>

                    <button
                      type="button"
                      className="botao botao-principal"
                      onClick={limparFiltros}
                    >
                      Ver todos os negócios
                    </button>
                  </div>
                )}
              </>
            )}

          </div>
        </div>
      </section>

    </main>
  );
}

export default ExplorarNegocios;
