package br.com.plurale.api.controllers;

import br.com.plurale.api.entidades.Categoria;
import br.com.plurale.api.entidades.Negocio;
import br.com.plurale.api.entidades.Usuario;
import br.com.plurale.api.repositories.CategoriaRepository;
import br.com.plurale.api.repositories.NegocioRepository;
import br.com.plurale.api.repositories.UsuarioRepository;
import br.com.plurale.api.servicos.ServicoImagemNegocio;

import java.io.IOException;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.oauth2.jwt.Jwt;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class NegocioControllerTest {

    private NegocioRepository negocioRepository;
    private CategoriaRepository categoriaRepository;
    private UsuarioRepository usuarioRepository;
    private ServicoImagemNegocio servicoImagemNegocio;

    private NegocioController controller;

    private Negocio negocio;
    private Categoria categoria;
    private Usuario usuario;
    private Jwt token;

    private final String imagemAntiga =
            "/uploads/negocios/imagem-antiga.jpg";

    private final String imagemNova =
            "/uploads/negocios/imagem-nova.jpg";

    @BeforeEach
    void configurar() {

        negocioRepository = mock(NegocioRepository.class);
        categoriaRepository = mock(CategoriaRepository.class);
        usuarioRepository = mock(UsuarioRepository.class);
        servicoImagemNegocio = mock(ServicoImagemNegocio.class);

        controller = new NegocioController(
                negocioRepository,
                categoriaRepository,
                usuarioRepository,
                servicoImagemNegocio
        );

        negocio = mock(Negocio.class);
        categoria = mock(Categoria.class);
        usuario = mock(Usuario.class);

        token = Jwt.withTokenValue("token-teste")
                .header("alg", "none")
                .subject("14")
                .build();

        when(negocioRepository.findByIdAndUsuario_IdAndAtivoTrue(12L, 14L))
                .thenReturn(Optional.of(negocio));

        when(negocio.getImagemUrl()).thenReturn(imagemAntiga);
        when(negocio.getCategoria()).thenReturn(categoria);
        when(negocio.getUsuario()).thenReturn(usuario);

        when(negocio.getId()).thenReturn(12L);
        when(negocio.getNome()).thenReturn("Negócio de teste");
        when(negocio.getDescricao()).thenReturn("Descrição de teste");
        when(negocio.getBairro()).thenReturn("Ilha do Governador");
        when(negocio.getCidade()).thenReturn("Rio de Janeiro");
        when(negocio.getEstado()).thenReturn("RJ");
        when(negocio.getTelefone()).thenReturn("21999999999");
        when(negocio.getInstagram()).thenReturn("@teste");
        when(negocio.getSite()).thenReturn(null);

        when(categoria.getId()).thenReturn(1L);
        when(categoria.getNome()).thenReturn("Serviços");

        when(usuario.getId()).thenReturn(14L);
    }

    @Test
    void deveManterSucessoQuandoFalharExclusaoDaImagemAntiga()
            throws IOException {

        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo",
                "imagem-nova.jpg",
                "image/jpeg",
                new byte[]{1, 2, 3}
        );

        when(servicoImagemNegocio.salvarImagem(any()))
                .thenReturn(imagemNova);

        when(negocioRepository.save(negocio))
                .thenReturn(negocio);

        when(negocioRepository.existsByImagemUrl(imagemAntiga))
                .thenReturn(false);

        doThrow(new IOException("Falha simulada na exclusão"))
                .when(servicoImagemNegocio)
                .excluirImagem(imagemAntiga);

        ResponseEntity<?> resposta = controller.enviarImagem(
                12L,
                arquivo,
                token
        );

        assertEquals(HttpStatus.OK, resposta.getStatusCode());

        verify(negocio).setImagemUrl(imagemNova);

        verify(negocioRepository).save(negocio);

        verify(servicoImagemNegocio).excluirImagem(imagemAntiga);

        assertNotNull(resposta.getBody());
    }
}
