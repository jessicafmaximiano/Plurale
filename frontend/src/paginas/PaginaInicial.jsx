import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './PaginaInicial.css';
import { listarCategorias } from '../servicos/categoriaServico';

function PaginaInicial() {
  const usuarioLogado = Boolean(sessionStorage.getItem('token'));

  const linkCadastro = usuarioLogado
    ? '/cadastro'
    : '/cadastro-usuario';

  const [categorias, setCategorias] = useState([]);

  // Carrega as categorias cadastradas na API
  useEffect(() => {
    async function carregarCategorias() {
      try {
        const dados = await listarCategorias();

        setCategorias(
          dados.filter(categoria => categoria.ativa)
        );
      } catch (erro) {
        console.error('Erro ao carregar categorias:', erro);
      }
    }

    carregarCategorias();
  }, []);

  // Localiza a categoria pelo nome e retorna sua rota com ID
  function obterLinkCategoria(nome) {
    const categoria = categorias.find(
      item =>
        item.nome.trim().toLocaleLowerCase('pt-BR') ===
        nome.trim().toLocaleLowerCase('pt-BR')
    );

    return categoria
      ? `/negocios?categoria=${categoria.id}`
      : '/negocios';
  }

  return (
    <main className="pagina-inicial">

      {/* HERO */}
      <section className="hero" id="inicio">
        <div className="hero-conteudo">

          <span className="hero-etiqueta">
            ✳ Empreendedorismo com identidade
          </span>

          <h1>
            Pequenos negócios.
            <br />
            <span>Grandes possibilidades!</span>
          </h1>

          <p className="hero-descricao">
            Descubra talentos, encontre serviços e fortaleça quem
            empreende perto de você. Conectamos pessoas e negócios
            começando pela Ilha do Governador.
          </p>

          <div className="hero-acoes">
            <Link to="/negocios" className="botao botao-principal">
              Explorar negócios <span>↗</span>
            </Link>

            <Link to={linkCadastro} className="botao botao-secundario">
              Quero participar
            </Link>
          </div>

          <div className="hero-mensagem">
            <span>✦</span>
            Feito na Ilha, fortalecido pela comunidade!
          </div>
        </div>

        {/* ILUSTRAÇÃO DA ILHA */}
        <div className="hero-visual" aria-label="Ilustração da Ilha do Governador e de sua comunidade">

          <div className="ilha-sol"></div>
          <div className="ilha-nuvem ilha-nuvem-um"></div>
          <div className="ilha-nuvem ilha-nuvem-dois"></div>

          <div className="ilha-mapa">
            <svg viewBox="0 0 420 250" role="img"
              aria-label="Representação ilustrada da Ilha do Governador">
              <path
                d="M34 115 L61 91 L91 96 L111 69 L145 76
                L165 48 L202 58 L222 32 L252 48 L278 34
                L302 58 L339 54 L365 78 L393 91 L374 119
                L389 143 L354 158 L332 184 L294 174
                L267 205 L235 191 L208 219 L174 193
                L145 207 L118 183 L83 190 L68 160 L37 151 Z"
                fill="#A855F7"
                stroke="#392052"
                strokeWidth="7"
                strokeLinejoin="round"
              />
              <path
                d="M75 128 Q145 104 207 133 T345 117"
                fill="none"
                stroke="#E8FF63"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="8 11"
              />
              <circle cx="208" cy="118" r="15" fill="#FF4F87" stroke="#392052" strokeWidth="5"/>
              <path
                d="M208 110 A8 8 0 1 0 208 126 A8 8 0 1 0 208 110"
                fill="#FFF8F3"
              />
            </svg>

            <span className="ilha-mapa-titulo">
              Ilha do Governador
            </span>

            <span className="ilha-mapa-legenda">
              NOSSO PONTO DE PARTIDA • RIO DE JANEIRO
            </span>
          </div>

          {/* COMUNIDADE DIVERSA */}
          <div className="ilha-pessoas">
            <span className="ilha-pessoa pessoa-um">👩🏾‍🦱</span>
            <span className="ilha-pessoa pessoa-dois">👨🏻‍🦳</span>
            <span className="ilha-pessoa pessoa-tres">👩🏻</span>
            <span className="ilha-pessoa pessoa-quatro">🧑🏽‍🦱</span>
          </div>

          <div className="ilha-apoio">
            <span>♡</span>
            <div>
              <strong>Juntos somos mais fortes!</strong>
              <small>Talentos locais, grandes histórias.</small>
            </div>
          </div>

          <span className="hero-adesivo hero-adesivo-um">✦</span>
          <span className="hero-adesivo hero-adesivo-dois">+</span>
          <span className="hero-adesivo hero-adesivo-tres">Pluralê!</span>
        </div>
      </section>

      {/* IDENTIDADE LOCAL */}
      <section className="secao-ilha" id="nossa-ilha">

        <div className="ilha-conteudo">
          <span className="etiqueta-secao">
            NOSSA HISTÓRIA COMEÇA AQUI
          </span>

          <h2>
            Nossa força vem da
            <span> Ilha do Governador.</span>
          </h2>

          <p>
            O Pluralê nasce com um propósito: aproximar pessoas,
            valorizar pequenos empreendedores e dar visibilidade
            a quem movimenta a economia da nossa região.
          </p>

          <p>
            Acreditamos em uma comunidade onde todos os talentos
            têm espaço, independentemente de sua história,
            identidade ou origem.
          </p>

          <div className="ilha-local-tag">
            <span>📍</span>
            Ilha do Governador — Rio de Janeiro
          </div>
        </div>

        <div className="ilha-beneficios">

          <article className="ilha-beneficio beneficio-roxo">
            <span>🗺️</span>
            <h3>Raízes locais</h3>
            <p>Valorizamos os negócios e talentos da nossa Ilha.</p>
          </article>

          <article className="ilha-beneficio beneficio-rosa">
            <span>🤝</span>
            <h3>Apoio de verdade</h3>
            <p>Conectamos empreendedores a novas oportunidades.</p>
          </article>

          <article className="ilha-beneficio beneficio-menta">
            <span>🌈</span>
            <h3>Diversidade importa</h3>
            <p>Um espaço de respeito, inclusão e possibilidades.</p>
          </article>

          <article className="ilha-beneficio beneficio-amarelo">
            <span>🚀</span>
            <h3>Crescimento coletivo</h3>
            <p>Fortalecemos quem empreende para crescer junto.</p>
          </article>

        </div>
      </section>

      {/* CATEGORIAS */}
      <section className="secao-categorias" id="categorias">
        <div className="titulo-secao">
          <span className="etiqueta-secao">ENCONTRE O QUE PROCURA</span>

          <h2>
            Um universo de possibilidades
            <span> para descobrir.</span>
          </h2>

          <p>
            Explore diferentes categorias e encontre empreendedores
            que têm muito a oferecer.
          </p>
        </div>

        <div className="grade-categorias">

          <Link
            to={obterLinkCategoria('Beleza e cuidados')}
            className="card-categoria categoria-beleza"
          >
            <span className="categoria-icone">✿</span>
            <h3>Beleza e cuidados</h3>
            <span className="categoria-link">Explorar ↗</span>
          </Link>

          <Link
            to={obterLinkCategoria('Moda e acessórios')}
            className="card-categoria categoria-moda"
          >
            <span className="categoria-icone">✳</span>
            <h3>Moda e acessórios</h3>
            <span className="categoria-link">Explorar ↗</span>
          </Link>

          <Link
            to={obterLinkCategoria('Alimentação')}
            className="card-categoria categoria-alimentacao"
          >
            <span className="categoria-icone">♡</span>
            <h3>Alimentação</h3>
            <span className="categoria-link">Explorar ↗</span>
          </Link>

          <Link
            to={obterLinkCategoria('Serviços')}
            className="card-categoria categoria-servicos"
          >
            <span className="categoria-icone">✦</span>
            <h3>Serviços</h3>
            <span className="categoria-link">Explorar ↗</span>
          </Link>

        </div>
      </section>

      {/* NEGÓCIOS EM DESTAQUE */}
      <section className="secao-destaques" id="destaques">
        <div className="titulo-secao titulo-destaques">
          <span className="etiqueta-secao">GENTE QUE FAZ ACONTECER</span>

          <h2>
            Conheça alguns negócios
            <span> da nossa comunidade.</span>
          </h2>

          <p>
            Cada empreendimento carrega criatividade, dedicação
            e uma história única.
          </p>
        </div>

        <div className="grade-negocios">

          <article className="card-negocio">
            <div className="negocio-imagem negocio-imagem-um">
              <span>✿</span>
            </div>

            <div className="negocio-conteudo">
              <span className="negocio-categoria">BELEZA E CUIDADOS</span>
              <h3>Ateliê Flor de Lis</h3>
              <p>Beleza, autocuidado e criatividade.</p>
              <span className="negocio-localizacao">📍 Ilha do Governador</span>
              <span className="negocio-demonstracao">Exemplo demonstrativo</span>
            </div>
          </article>

          <article className="card-negocio">
            <div className="negocio-imagem negocio-imagem-dois">
              <span>♡</span>
            </div>

            <div className="negocio-conteudo">
              <span className="negocio-categoria">ALIMENTAÇÃO</span>
              <h3>Sabores da Ilha</h3>
              <p>Comida feita com carinho e identidade.</p>
              <span className="negocio-localizacao">📍 Ilha do Governador</span>
              <span className="negocio-demonstracao">Exemplo demonstrativo</span>
            </div>
          </article>

          <article className="card-negocio">
            <div className="negocio-imagem negocio-imagem-tres">
              <span>✳</span>
            </div>

            <div className="negocio-conteudo">
              <span className="negocio-categoria">MODA E ACESSÓRIOS</span>
              <h3>Estilo Autêntico</h3>
              <p>Personalidade e estilo em cada detalhe.</p>
              <span className="negocio-localizacao">📍 Ilha do Governador</span>
              <span className="negocio-demonstracao">Exemplo demonstrativo</span>
            </div>
          </article>

        </div>

        <div className="destaques-acoes">
          <Link to="/negocios" className="botao botao-principal">
            Ver todos os negócios <span>↗</span>
          </Link>
        </div>
      </section>

      {/* CHAMADA PARA CADASTRO */}
      <section className="secao-cadastro" id="cadastro">
        <div className="cadastro-conteudo">
          <span className="etiqueta-secao">SEU NEGÓCIO TEM ESPAÇO AQUI</span>

          <h2>
            Sua ideia merece
            <br />
            <span>ser vista pelo mundo!</span>
          </h2>

          <p>
            Divulgue seu trabalho, conecte-se com novos clientes
            e faça parte de uma comunidade que acredita na força
            do empreendedorismo local, começando pela Ilha do Governador.
          </p>

          <Link to={linkCadastro} className="botao botao-cadastro">
            Quero cadastrar meu negócio <span>↗</span>
          </Link>
        </div>

        <div className="cadastro-decoracao" aria-hidden="true">
          <span>✳</span>
          <span>+</span>
          <span>✦</span>
        </div>
      </section>

      {/* RODAPÉ / SOBRE */}
      <footer className="rodape" id="sobre">
        <div className="rodape-conteudo">

          <div className="rodape-marca">
            <Link to="/" className="rodape-logotipo">
              Pluralê<span>!</span>
            </Link>

            <p>
              Pequenos negócios, grandes possibilidades.
              <br />
              Começando pela Ilha do Governador.
            </p>
          </div>

          <div className="rodape-sobre">
            <h3>Sobre o Pluralê</h3>
            <p>
              O Pluralê é uma plataforma criada para dar visibilidade
              aos pequenos negócios, incentivar conexões entre
              empreendedores e consumidores e valorizar a diversidade
              e a economia local.
            </p>
          </div>

          <div className="rodape-links">
            <h3>Explore</h3>
            <Link to="/">Início</Link>
            <Link to="/negocios">Negócios</Link>
            <Link to="/#categorias">Categorias</Link>
            <Link to={linkCadastro}>Divulgue seu negócio</Link>
          </div>

        </div>

        <div className="rodape-final">
          <p>© 2026 Pluralê. Todos os direitos reservados.</p>
          <p>Desenvolvido por Jéssica Maximiano.</p>
        </div>
      </footer>

    </main>
  );
}

export default PaginaInicial;
