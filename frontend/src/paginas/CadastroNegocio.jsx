import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './CadastroNegocio.css';
import { listarCategorias } from '../servicos/categoriaServico';
import API_URL from '../servicos/api';

function CadastroNegocio() {
  const navigate = useNavigate();

  const [mensagem, setMensagem] = useState('');
  const [tipoMensagem, setTipoMensagem] = useState('');

  const [categorias, setCategorias] = useState([]);
  const [carregandoCategorias, setCarregandoCategorias] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [idNegocioCriado, setIdNegocioCriado] = useState(null);

  const [usuario, setUsuario] = useState(null);

  const [imagem, setImagem] = useState(null);
  const [previewImagem, setPreviewImagem] = useState('');

  const [formulario, setFormulario] = useState({
    nome: '',
    categoriaId: '',
    descricao: '',
    bairro: '',
    cidade: 'Rio de Janeiro',
    telefone: '',
    instagram: '',
    site: '',
  });

  // Recupera os dados da pessoa autenticada
  useEffect(() => {
    try {
      const dadosUsuario = sessionStorage.getItem('usuario');

      if (dadosUsuario) {
        setUsuario(JSON.parse(dadosUsuario));
      }
    } catch (erro) {
      console.error('Erro ao recuperar usuário:', erro);
    }
  }, []);

  // Carrega as categorias disponíveis
  useEffect(() => {
    async function carregarCategorias() {
      try {
        const dados = await listarCategorias();

        const categoriasAtivas = dados
          .filter(categoria => categoria.ativa)
          .sort((a, b) => {
            const nomeA = a.nome.trim().toLocaleLowerCase('pt-BR');
            const nomeB = b.nome.trim().toLocaleLowerCase('pt-BR');

            if (nomeA === 'outros' && nomeB !== 'outros') {
              return 1;
            }

            if (nomeB === 'outros' && nomeA !== 'outros') {
              return -1;
            }

            return a.nome.localeCompare(b.nome, 'pt-BR');
          });

        setCategorias(categoriasAtivas);

      } catch (erro) {
        console.error('Erro ao carregar categorias:', erro);

        setMensagem('Não foi possível carregar as categorias.');
        setTipoMensagem('erro');

      } finally {
        setCarregandoCategorias(false);
      }
    }

    carregarCategorias();
  }, []);

  // Cria e libera a prévia da imagem
  useEffect(() => {
    if (!imagem) {
      setPreviewImagem('');
      return;
    }

    const urlImagem = URL.createObjectURL(imagem);
    setPreviewImagem(urlImagem);

    return () => URL.revokeObjectURL(urlImagem);
  }, [imagem]);

  // Atualiza os campos do formulário
  function atualizarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario({
      ...formulario,
      [name]: value,
    });
  }

  // Seleciona e valida a imagem
  function selecionarImagem(evento) {
    const arquivo = evento.target.files[0];

    setMensagem('');
    setTipoMensagem('');

    if (!arquivo) {
      setImagem(null);
      return;
    }

    const formatosPermitidos = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!formatosPermitidos.includes(arquivo.type)) {
      setImagem(null);
      evento.target.value = '';

      setMensagem('Formato inválido. Selecione uma imagem JPG, PNG ou WEBP.');
      setTipoMensagem('erro');
      return;
    }

    if (arquivo.size > 5 * 1024 * 1024) {
      setImagem(null);
      evento.target.value = '';

      setMensagem('A imagem deve ter no máximo 5 MB.');
      setTipoMensagem('erro');
      return;
    }

    setImagem(arquivo);
  }

  // Envia a imagem para a API
  async function enviarImagem(idNegocio, token) {
    const dadosImagem = new FormData();

    dadosImagem.append('arquivo', imagem);

    const resposta = await fetch(
      `${API_URL}/negocios/${idNegocio}/imagem`,
      {
        method: 'POST',

        headers: {
          Authorization: `Bearer ${token}`,
        },

        body: dadosImagem,
      }
    );

    const textoResposta = await resposta.text();

    let dados = {};

    try {
      dados = textoResposta ? JSON.parse(textoResposta) : {};
    } catch {
      dados = { mensagem: textoResposta };
    }

    if (!resposta.ok) {
      throw new Error(
        dados.mensagem ||
        dados.message ||
        'O negócio foi cadastrado, mas não foi possível enviar a imagem.'
      );
    }
  }

  // Envia o cadastro para a API Java
  async function cadastrarNegocio(evento) {
    evento.preventDefault();

    setMensagem('');
    setTipoMensagem('');

    const token = sessionStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    if (idNegocioCriado) {
      return;
    }

    setEnviando(true);

    try {
      const resposta = await fetch(`${API_URL}/negocios`, {
        method: 'POST',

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
      });

      const textoResposta = await resposta.text();

      let dados = {};

      try {
        dados = textoResposta ? JSON.parse(textoResposta) : {};
      } catch {
        dados = { mensagem: textoResposta };
      }

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem ||
          dados.message ||
          'Não foi possível cadastrar o negócio.'
        );
      }

      setIdNegocioCriado(dados.id);

      // Envia a imagem somente depois de criar o negócio
      if (imagem) {
        try {
          await enviarImagem(dados.id, token);

          setTipoMensagem('sucesso');
          setMensagem(
            `Negócio cadastrado com sucesso! Sua imagem também foi enviada. Número de cadastro: ${dados.id}.`
          );

        } catch (erroImagem) {
          console.error('Erro ao enviar imagem:', erroImagem);

          setTipoMensagem('erro');
          setMensagem(
            `O negócio foi cadastrado com sucesso, mas houve um problema ao enviar a imagem: ${erroImagem.message}`
          );
        }

      } else {
        setTipoMensagem('sucesso');
        setMensagem(
          `Negócio cadastrado com sucesso! Seu número de cadastro é ${dados.id}.`
        );
      }

    } catch (erro) {
      console.error('Erro ao cadastrar negócio:', erro);

      setTipoMensagem('erro');
      setMensagem(erro.message);

    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="pagina-cadastro">

      <section className="cadastro-cabecalho">
        <div className="container">

          <span>FAÇA PARTE DO PLURALÊ</span>

          <h1>Seu negócio merece ser descoberto.</h1>

          <p>
            Apresente seu trabalho e ajude mais pessoas a conhecerem
            o que você oferece.
          </p>

        </div>
      </section>

      <section className="cadastro-formulario">
        <div className="container">

          <form onSubmit={cadastrarNegocio}>

            <div className="formulario-titulo">
              <h2>Conte um pouco sobre seu negócio</h2>

              <p>
                Preencha as informações abaixo para apresentar sua empresa.
              </p>
            </div>

            <div className="campo-formulario">
              <label htmlFor="nomeNegocio">
                Nome do negócio *
              </label>

              <input
                type="text"
                id="nomeNegocio"
                name="nome"
                value={formulario.nome}
                onChange={atualizarCampo}
                placeholder="Ex.: Ateliê Flor de Lis"
                maxLength="150"
                required
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="responsavel">
                Nome do responsável
              </label>

              <input
                type="text"
                id="responsavel"
                value={usuario?.nome || ''}
                placeholder="Faça login para identificar o responsável"
                readOnly
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="categoria">
                Categoria *
              </label>

              <select
                id="categoria"
                name="categoriaId"
                value={formulario.categoriaId}
                onChange={atualizarCampo}
                required
                disabled={
                  carregandoCategorias || categorias.length === 0
                }
              >
                <option value="" disabled>
                  {carregandoCategorias
                    ? 'Carregando categorias...'
                    : 'Selecione uma categoria'}
                </option>

                {categorias.map(categoria => (
                  <option
                    key={categoria.id}
                    value={categoria.id}
                  >
                    {categoria.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="campo-formulario">
              <label htmlFor="descricao">
                Descrição do negócio *
              </label>

              <textarea
                id="descricao"
                name="descricao"
                rows="5"
                value={formulario.descricao}
                onChange={atualizarCampo}
                placeholder="Conte o que você oferece e o que torna seu negócio especial."
                required
              />
            </div>

            <div className="formulario-duas-colunas">

              <div className="campo-formulario">
                <label htmlFor="bairro">
                  Bairro *
                </label>

                <input
                  type="text"
                  id="bairro"
                  name="bairro"
                  value={formulario.bairro}
                  onChange={atualizarCampo}
                  placeholder="Ex.: Jardim Guanabara"
                  maxLength="100"
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="cidade">
                  Cidade *
                </label>

                <input
                  type="text"
                  id="cidade"
                  name="cidade"
                  value={formulario.cidade}
                  onChange={atualizarCampo}
                  maxLength="100"
                  required
                />
              </div>

            </div>

            <div className="campo-formulario">
              <label htmlFor="telefone">
                WhatsApp ou telefone *
              </label>

              <input
                type="tel"
                id="telefone"
                name="telefone"
                value={formulario.telefone}
                onChange={atualizarCampo}
                placeholder="(21) 99999-9999"
                maxLength="20"
                required
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="instagram">
                Instagram
              </label>

              <input
                type="text"
                id="instagram"
                name="instagram"
                value={formulario.instagram}
                onChange={atualizarCampo}
                placeholder="@seunegocio ou link do Instagram"
                maxLength="150"
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="site">
                Site
              </label>

              <input
                type="text"
                id="site"
                name="site"
                value={formulario.site}
                onChange={atualizarCampo}
                placeholder="https://www.seunegocio.com.br"
                maxLength="255"
              />
            </div>

            <div className="campo-formulario campo-imagem-negocio">
              <label htmlFor="imagem">
                Imagem do negócio
              </label>

              <input
                type="file"
                id="imagem"
                name="imagem"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={selecionarImagem}
                disabled={enviando || Boolean(idNegocioCriado)}
              />

              <small>
                Escolha uma imagem JPG, PNG ou WEBP de até 5 MB.
              </small>

              {previewImagem && (
                <div className="preview-imagem-negocio">
                  <img
                    src={previewImagem}
                    alt="Prévia da imagem do negócio"
                  />
                </div>
              )}
            </div>

            <p className="aviso-formulario">
              Os campos marcados com * são obrigatórios.
            </p>

            <button
              type="submit"
              className="botao-enviar-cadastro"
              disabled={
                carregandoCategorias ||
                categorias.length === 0 ||
                enviando ||
                Boolean(idNegocioCriado)
              }
            >
              {enviando
                ? 'Enviando cadastro...'
                : idNegocioCriado
                  ? 'Cadastro concluído'
                  : 'Enviar cadastro'}
            </button>

            {mensagem && (
              <p
                className={`mensagem-formulario ${tipoMensagem}`}
                role="status"
              >
                {mensagem}
              </p>
            )}

          </form>

        </div>
      </section>

    </div>
  );
}

export default CadastroNegocio;
