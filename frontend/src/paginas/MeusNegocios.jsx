import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URL from '../servicos/api';
import { listarCategorias } from '../servicos/categoriaServico';
import './MeusNegocios.css';

function MeusNegocios() {
  const navigate = useNavigate();

  const [negocios, setNegocios] = useState([]);
  const [negociosDesativados, setNegociosDesativados] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [desativandoId, setDesativandoId] = useState(null);
  const [reativandoId, setReativandoId] = useState(null);

  const [mensagem, setMensagem] = useState('');
  const [tipoMensagem, setTipoMensagem] = useState('');
  const [erroCarregamento, setErroCarregamento] = useState(false);

  const [negocioEditando, setNegocioEditando] = useState(null);
  const [imagemSelecionada, setImagemSelecionada] = useState(null);
  const [previewImagem, setPreviewImagem] = useState('');

  const [formulario, setFormulario] = useState({
    nome: '',
    descricao: '',
    categoriaId: '',
    bairro: '',
    cidade: 'Rio de Janeiro',
    telefone: '',
    instagram: '',
    site: '',
  });

  function montarUrlImagem(imagemUrl) {
    if (!imagemUrl) return '';

    if (/^https?:\/\//i.test(imagemUrl)) {
      return imagemUrl;
    }

    const enderecoServidor = API_URL.replace(/\/api\/?$/, '');
    const caminhoImagem = imagemUrl.startsWith('/')
      ? imagemUrl
      : `/${imagemUrl}`;

    return `${enderecoServidor}${caminhoImagem}`;
  }

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      const token = sessionStorage.getItem('token');

      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        setCarregando(true);
        setErroCarregamento(false);

        const [
          respostaNegocios,
          respostaDesativados,
          dadosCategorias,
        ] = await Promise.all([
          fetch(`${API_URL}/negocios/meus`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/negocios/meus/desativados`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          listarCategorias(),
        ]);

        if (
          respostaNegocios.status === 401 ||
          respostaDesativados.status === 401
        ) {
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('usuario');
          navigate('/login', { replace: true });
          return;
        }

        if (!respostaNegocios.ok || !respostaDesativados.ok) {
          throw new Error('Não foi possível carregar seus negócios.');
        }

        const dadosNegocios = await respostaNegocios.json();
        const dadosDesativados = await respostaDesativados.json();

        if (ativo) {
          setNegocios(dadosNegocios);
          setNegociosDesativados(dadosDesativados);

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
        }
      } catch (erro) {
        console.error('Erro ao carregar negócios:', erro);

        if (ativo) {
          setMensagem(erro.message);
          setTipoMensagem('erro');
          setErroCarregamento(true);
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarDados();

    return () => {
      ativo = false;
    };
  }, [navigate]);

  // Libera a URL temporária da prévia quando ela muda ou o componente fecha.
  useEffect(() => {
    return () => {
      if (previewImagem.startsWith('blob:')) {
        URL.revokeObjectURL(previewImagem);
      }
    };
  }, [previewImagem]);

  // Fecha o modal com a tecla Escape.
  useEffect(() => {
    if (!negocioEditando) return;

    function lidarComTecla(evento) {
      if (evento.key === 'Escape' && !salvando) {
        cancelarEdicao();
      }
    }

    document.addEventListener('keydown', lidarComTecla);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', lidarComTecla);
      document.body.style.overflow = '';
    };
  }, [negocioEditando, salvando]);

  function atualizarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario(anterior => ({
      ...anterior,
      [name]: value,
    }));
  }

  function iniciarEdicao(negocio) {
    setNegocioEditando(negocio);
    setImagemSelecionada(null);
    setPreviewImagem(montarUrlImagem(negocio.imagemUrl));

    setFormulario({
      nome: negocio.nome || '',
      descricao: negocio.descricao || '',
      categoriaId: String(negocio.categoriaId || ''),
      bairro: negocio.bairro || '',
      cidade: negocio.cidade || 'Rio de Janeiro',
      telefone: negocio.telefone || '',
      instagram: negocio.instagram || '',
      site: negocio.site || '',
    });

    setMensagem('');
    setTipoMensagem('');
  }

  function cancelarEdicao() {
    if (salvando) return;

    setNegocioEditando(null);
    setImagemSelecionada(null);
    setPreviewImagem('');
    setMensagem('');
    setTipoMensagem('');
  }

  function selecionarImagem(evento) {
    const arquivo = evento.target.files?.[0];

    if (!arquivo) return;

    const tiposPermitidos = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!tiposPermitidos.includes(arquivo.type)) {
      setMensagem('Selecione uma imagem JPG, PNG ou WEBP.');
      setTipoMensagem('erro');
      evento.target.value = '';
      return;
    }

    if (arquivo.size > 5 * 1024 * 1024) {
      setMensagem('A imagem deve ter no máximo 5 MB.');
      setTipoMensagem('erro');
      evento.target.value = '';
      return;
    }

    setImagemSelecionada(arquivo);
    setPreviewImagem(URL.createObjectURL(arquivo));
    setMensagem('');
    setTipoMensagem('');
  }

  async function salvarEdicao(evento) {
    evento.preventDefault();

    const token = sessionStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    if (!negocioEditando) return;

    setSalvando(true);
    setMensagem('');

    try {
      // Primeiro, atualiza os dados textuais do negócio.
      const resposta = await fetch(
        `${API_URL}/negocios/${negocioEditando.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            nome: formulario.nome,
            descricao: formulario.descricao,
            categoriaId: Number(formulario.categoriaId),
            bairro: formulario.bairro,
            cidade: formulario.cidade,
            telefone: formulario.telefone,
            instagram: formulario.instagram,
            site: formulario.site,
          }),
        }
      );

      const textoResposta = await resposta.text();
      let dados = {};

      try {
        dados = textoResposta ? JSON.parse(textoResposta) : {};
      } catch {
        dados = { mensagem: textoResposta };
      }

      if (resposta.status === 401) {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('usuario');
        navigate('/login');
        return;
      }

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem ||
          dados.message ||
          'Não foi possível atualizar o negócio.'
        );
      }

      // Atualiza a imagem somente se um novo arquivo foi selecionado.
      if (imagemSelecionada) {
        const dadosImagem = new FormData();
        dadosImagem.append('arquivo', imagemSelecionada);

        const respostaImagem = await fetch(
          `${API_URL}/negocios/${negocioEditando.id}/imagem`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: dadosImagem,
          }
        );

        if (respostaImagem.status === 401) {
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('usuario');
          navigate('/login');
          return;
        }

        if (!respostaImagem.ok) {
          const erroImagem = await respostaImagem.text();
          throw new Error(
            erroImagem || 'Os dados foram atualizados, mas não foi possível enviar a imagem.'
          );
        }
      }

      // Busca novamente os negócios para obter a imagem e os dados atualizados.
      const respostaLista = await fetch(`${API_URL}/negocios/meus`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (respostaLista.ok) {
        const listaAtualizada = await respostaLista.json();
        setNegocios(listaAtualizada);
      } else {
        setNegocios(anterior =>
          anterior.map(item => item.id === negocioEditando.id
            ? { ...item, ...dados }
            : item
          )
        );
      }

      setNegocioEditando(null);
      setImagemSelecionada(null);
      setPreviewImagem('');
      setTipoMensagem('sucesso');
      setMensagem('Informações do negócio atualizadas com sucesso!');

    } catch (erro) {
      console.error('Erro ao atualizar negócio:', erro);
      setTipoMensagem('erro');
      setMensagem(erro.message);
    } finally {
      setSalvando(false);
    }
  }

  async function desativarNegocio(negocio) {
    const confirmar = window.confirm(
      `Deseja realmente desativar "${negocio.nome}"?\n\n` +
      'Ele deixará de aparecer na vitrine pública, mas continuará ' +
      'registrado no Pluralê.'
    );

    if (!confirmar) return;

    const token = sessionStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    setDesativandoId(negocio.id);
    setMensagem('');

    try {
      const resposta = await fetch(
        `${API_URL}/negocios/${negocio.id}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (resposta.status === 401) {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('usuario');
        navigate('/login');
        return;
      }

      if (!resposta.ok) {
        const texto = await resposta.text();
        let dados = {};

        try {
          dados = texto ? JSON.parse(texto) : {};
        } catch {
          dados = { mensagem: texto };
        }

        throw new Error(
          dados.mensagem ||
          dados.message ||
          'Não foi possível desativar o negócio.'
        );
      }

      setNegocios(anterior =>
        anterior.filter(item => item.id !== negocio.id)
      );

      setNegociosDesativados(anterior => [...anterior, negocio]);

      if (negocioEditando?.id === negocio.id) {
        cancelarEdicao();
      }

      setTipoMensagem('sucesso');
      setMensagem(`O negócio "${negocio.nome}" foi desativado com sucesso.`);
    } catch (erro) {
      console.error('Erro ao desativar negócio:', erro);
      setTipoMensagem('erro');
      setMensagem(erro.message);
    } finally {
      setDesativandoId(null);
    }
  }

  async function reativarNegocio(negocio) {
    const confirmar = window.confirm(
      `Deseja reativar "${negocio.nome}"?\n\n` +
      'Ele voltará a aparecer na vitrine pública do Pluralê.'
    );

    if (!confirmar) return;

    const token = sessionStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    setReativandoId(negocio.id);
    setMensagem('');

    try {
      const resposta = await fetch(
        `${API_URL}/negocios/${negocio.id}/reativar`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const textoResposta = await resposta.text();
      let dados = {};

      try {
        dados = textoResposta ? JSON.parse(textoResposta) : {};
      } catch {
        dados = { mensagem: textoResposta };
      }

      if (resposta.status === 401) {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('usuario');
        navigate('/login');
        return;
      }

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem ||
          dados.message ||
          'Não foi possível reativar o negócio.'
        );
      }

      setNegocios(anterior => [...anterior, dados]);
      setNegociosDesativados(anterior =>
        anterior.filter(item => item.id !== negocio.id)
      );

      setTipoMensagem('sucesso');
      setMensagem(`O negócio "${dados.nome}" foi reativado com sucesso!`);
    } catch (erro) {
      console.error('Erro ao reativar negócio:', erro);
      setTipoMensagem('erro');
      setMensagem(erro.message);
    } finally {
      setReativandoId(null);
    }
  }

  return (
    <section className="pagina-meus-negocios">
      <div className="cabecalho-meus-negocios">
        <span>ÁREA DO EMPREENDEDOR</span>
        <h1>Meus negócios</h1>
        <p>
          Gerencie as informações dos seus empreendimentos
          e mantenha sua vitrine atualizada.
        </p>
      </div>

      <div className="conteudo-meus-negocios">
        {mensagem && (
          <p
            className={`mensagem-meus-negocios ${tipoMensagem}`}
            role="status"
          >
            {mensagem}
          </p>
        )}

        {carregando && <p>Carregando seus negócios...</p>}

        {!carregando && !erroCarregamento && (
          <>
            <div className="titulo-listagem-negocios">
              <h2>Seus empreendimentos ativos</h2>
              <span>
                {negocios.length === 1
                  ? '1 negócio cadastrado'
                  : `${negocios.length} negócios cadastrados`}
              </span>
            </div>

            {negocios.length === 0 ? (
              <div className="vazio-meus-negocios">
                <span>🏪</span>
                <h2>Você ainda não tem negócios ativos cadastrados.</h2>
                <p>
                  Cadastre um novo empreendimento ou consulte
                  seus negócios desativados abaixo.
                </p>
              </div>
            ) : (
              <div className="grade-meus-negocios">
                {negocios.map(negocio => (
                  <article className="card-meus-negocios" key={negocio.id}>
                    <span className="categoria-meus-negocios">
                      {negocio.categoriaNome}
                    </span>

                    <h3>{negocio.nome}</h3>
                    <p>{negocio.descricao}</p>

                    <div className="detalhes-meus-negocios">
                      <span>📍 {negocio.bairro}, {negocio.cidade}</span>
                      <span>☎ {negocio.telefone}</span>
                    </div>

                    <div className="acoes-meus-negocios">
                      <button
                        type="button"
                        className="botao-editar-negocio"
                        onClick={() => iniciarEdicao(negocio)}
                      >
                        Editar informações
                      </button>

                      <button
                        type="button"
                        className="botao-desativar-negocio"
                        onClick={() => desativarNegocio(negocio)}
                        disabled={
                          desativandoId !== null || reativandoId !== null
                        }
                      >
                        {desativandoId === negocio.id
                          ? 'Desativando...'
                          : 'Desativar negócio'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <button
              type="button"
              className="botao-novo-negocio"
              onClick={() => navigate('/cadastro')}
            >
              + Cadastrar outro negócio
            </button>

            <section className="secao-negocios-desativados">
              <div className="titulo-listagem-negocios">
                <h2>Negócios desativados</h2>
                <span>
                  {negociosDesativados.length === 1
                    ? '1 negócio desativado'
                    : `${negociosDesativados.length} negócios desativados`}
                </span>
              </div>

              {negociosDesativados.length === 0 ? (
                <div className="vazio-meus-negocios">
                  <p>Você não possui negócios desativados.</p>
                </div>
              ) : (
                <div className="grade-meus-negocios">
                  {negociosDesativados.map(negocio => (
                    <article
                      className="card-meus-negocios card-negocio-desativado"
                      key={negocio.id}
                    >
                      <span className="categoria-meus-negocios">
                        {negocio.categoriaNome}
                      </span>

                      <span className="etiqueta-negocio-desativado">
                        Desativado
                      </span>

                      <h3>{negocio.nome}</h3>
                      <p>{negocio.descricao}</p>

                      <div className="detalhes-meus-negocios">
                        <span>📍 {negocio.bairro}, {negocio.cidade}</span>
                      </div>

                      <div className="acoes-meus-negocios">
                        <button
                          type="button"
                          className="botao-reativar-negocio"
                          onClick={() => reativarNegocio(negocio)}
                          disabled={
                            reativandoId !== null || desativandoId !== null
                          }
                        >
                          {reativandoId === negocio.id
                            ? 'Reativando...'
                            : 'Reativar negócio'}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {negocioEditando && (
        <div
          className="modal-edicao-negocio"
          onMouseDown={evento => {
            if (
              evento.target === evento.currentTarget &&
              !salvando
            ) {
              cancelarEdicao();
            }
          }}
        >
          <div
            className="area-edicao-negocio"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tituloModalEdicao"
          >
            <button
              type="button"
              className="botao-fechar-modal-edicao"
              onClick={cancelarEdicao}
              disabled={salvando}
              aria-label="Fechar janela de edição"
            >
              ×
            </button>

            <div className="titulo-edicao-negocio">
              <span>EDITANDO NEGÓCIO Nº {negocioEditando.id}</span>
              <h2 id="tituloModalEdicao">Atualize suas informações</h2>
              <p>Altere os dados do seu empreendimento.</p>
            </div>

            <form onSubmit={salvarEdicao}>
              <div className="campo-imagem-edicao">
                <label>Imagem do negócio</label>

                {previewImagem ? (
                  <img
                    className="preview-imagem-negocio"
                    src={previewImagem}
                    alt={`Imagem de ${negocioEditando.nome}`}
                  />
                ) : (
                  <div className="sem-imagem-negocio">
                    <span>🏪</span>
                    <p>Este negócio ainda não possui imagem.</p>
                  </div>
                )}

                <label
                  htmlFor="imagemEdicao"
                  className="botao-selecionar-imagem"
                >
                  {imagemSelecionada
                    ? 'Escolher outra imagem'
                    : 'Adicionar ou trocar imagem'}
                </label>

                <input
                  id="imagemEdicao"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={selecionarImagem}
                  disabled={salvando}
                />

                <small>
                  Formatos JPG, PNG ou WEBP. Tamanho máximo: 5 MB.
                </small>
              </div>

              <div className="campo-meus-negocios">
                <label htmlFor="nomeEdicao">Nome do negócio *</label>
                <input
                  id="nomeEdicao"
                  name="nome"
                  value={formulario.nome}
                  onChange={atualizarCampo}
                  maxLength="150"
                  required
                />
              </div>

              <div className="campo-meus-negocios">
                <label htmlFor="categoriaEdicao">Categoria *</label>
                <select
                  id="categoriaEdicao"
                  name="categoriaId"
                  value={formulario.categoriaId}
                  onChange={atualizarCampo}
                  required
                >
                  <option value="" disabled>
                    Selecione uma categoria
                  </option>

                  {categorias.map(categoria => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="campo-meus-negocios">
                <label htmlFor="descricaoEdicao">Descrição *</label>
                <textarea
                  id="descricaoEdicao"
                  name="descricao"
                  rows="5"
                  value={formulario.descricao}
                  onChange={atualizarCampo}
                  required
                />
              </div>

              <div className="campo-meus-negocios">
                <label htmlFor="bairroEdicao">Bairro *</label>
                <input
                  id="bairroEdicao"
                  name="bairro"
                  value={formulario.bairro}
                  onChange={atualizarCampo}
                  maxLength="100"
                  required
                />
              </div>

              <div className="campo-meus-negocios">
                <label htmlFor="cidadeEdicao">Cidade *</label>
                <input
                  id="cidadeEdicao"
                  name="cidade"
                  value={formulario.cidade}
                  onChange={atualizarCampo}
                  maxLength="100"
                  required
                />
              </div>

              <div className="campo-meus-negocios">
                <label htmlFor="telefoneEdicao">
                  WhatsApp ou telefone *
                </label>
                <input
                  id="telefoneEdicao"
                  name="telefone"
                  value={formulario.telefone}
                  onChange={atualizarCampo}
                  maxLength="20"
                  required
                />
              </div>

              <div className="campo-meus-negocios">
                <label htmlFor="instagramEdicao">Instagram</label>
                <input
                  id="instagramEdicao"
                  name="instagram"
                  value={formulario.instagram}
                  onChange={atualizarCampo}
                  maxLength="150"
                  placeholder="@seunegocio"
                />
              </div>

              <div className="campo-meus-negocios">
                <label htmlFor="siteEdicao">Site</label>
                <input
                  id="siteEdicao"
                  name="site"
                  value={formulario.site}
                  onChange={atualizarCampo}
                  maxLength="255"
                  placeholder="https://www.seunegocio.com.br"
                />
              </div>

              <div className="botoes-edicao-negocio">
                <button type="submit" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Salvar alterações'}
                </button>

                <button
                  type="button"
                  className="botao-cancelar-edicao"
                  onClick={cancelarEdicao}
                  disabled={salvando}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default MeusNegocios;
