package br.com.plurale.api.servicos;

import br.com.plurale.api.entidades.TokenRecuperacaoSenha;
import br.com.plurale.api.entidades.Usuario;
import br.com.plurale.api.repositories.TokenRecuperacaoSenhaRepository;
import br.com.plurale.api.repositories.UsuarioRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class ServicoRecuperacaoSenha {

    private static final Logger logger =
            LoggerFactory.getLogger(ServicoRecuperacaoSenha.class);

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UsuarioRepository usuarioRepository;
    private final TokenRecuperacaoSenhaRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final long validadeMinutos;
    private final String enderecoFrontend;
    private final boolean exibirLinkNoConsole;

    public ServicoRecuperacaoSenha(
            UsuarioRepository usuarioRepository,
            TokenRecuperacaoSenhaRepository tokenRepository,
            PasswordEncoder passwordEncoder,
            @Value("${plurale.recuperacao.expiration-minutes:15}")
            long validadeMinutos,
            @Value("${plurale.frontend.url:http://localhost:5173}")
            String enderecoFrontend,
            @Value("${plurale.recuperacao.exibir-link-no-console:false}")
            boolean exibirLinkNoConsole) {

        this.usuarioRepository = usuarioRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.validadeMinutos = validadeMinutos;
        this.enderecoFrontend = enderecoFrontend;
        this.exibirLinkNoConsole = exibirLinkNoConsole;
    }

    @Transactional
    public void gerarLinkRecuperacao(String email) {

        String emailNormalizado = email.trim().toLowerCase();

        Usuario usuario = usuarioRepository
                .findByEmail(emailNormalizado)
                .orElse(null);

        if (usuario == null ||
                !Boolean.TRUE.equals(usuario.getAtivo())) {
            return;
        }

        // Invalida tokens anteriores do mesmo usuário.
        tokenRepository.deleteAllByUsuario(usuario);

        // Gera um token aleatório e seguro.
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);

        String token = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);

        // Armazena somente o hash do token.
        TokenRecuperacaoSenha registro =
                new TokenRecuperacaoSenha();

        registro.setUsuario(usuario);
        registro.setTokenHash(gerarHash(token));

        registro.setDataExpiracao(
                LocalDateTime.now().plusMinutes(validadeMinutos)
        );

        registro.setUtilizado(false);

        tokenRepository.save(registro);

        // Disponibiliza o link somente no console,
        // quando o modo de desenvolvimento estiver ativado.
        if (exibirLinkNoConsole) {

            String link = enderecoFrontend
                    + "/redefinir-senha?token="
                    + token;

            logger.warn(
                    "LINK DE RECUPERACAO PARA TESTE LOCAL: {}",
                    link
            );
        }
    }

    @Transactional
    public void redefinirSenha(String token, String novaSenha) {

        String hash = gerarHash(token);

        TokenRecuperacaoSenha registro = tokenRepository
                .findByTokenHash(hash)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Token inválido ou inexistente."
                        )
                );

        if (Boolean.TRUE.equals(registro.getUtilizado())) {
            throw new IllegalArgumentException(
                    "Este link de recuperação já foi utilizado."
            );
        }

        if (!LocalDateTime.now().isBefore(
                registro.getDataExpiracao())) {

            throw new IllegalArgumentException(
                    "Este link de recuperação expirou."
            );
        }

        Usuario usuario = registro.getUsuario();

        if (!Boolean.TRUE.equals(usuario.getAtivo())) {
            throw new IllegalArgumentException(
                    "Esta conta está desativada."
            );
        }

        // Atualiza a senha utilizando BCrypt.
        usuario.setSenhaHash(
                passwordEncoder.encode(novaSenha)
        );

        usuarioRepository.save(usuario);

        // Impede a reutilização do token.
        registro.setUtilizado(true);

        tokenRepository.save(registro);
    }

    private String gerarHash(String valor) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    valor.getBytes(
                            java.nio.charset.StandardCharsets.UTF_8
                    )
            );

            return HexFormat.of().formatHex(hash);

        } catch (java.security.NoSuchAlgorithmException erro) {

            throw new IllegalStateException(
                    "Não foi possível gerar o hash do token.",
                    erro
            );
        }
    }
}
