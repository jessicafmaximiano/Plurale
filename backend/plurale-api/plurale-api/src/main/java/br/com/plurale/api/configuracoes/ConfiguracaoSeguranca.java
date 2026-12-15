package br.com.plurale.api.configuracoes;

import java.util.Base64;
import java.util.List;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import br.com.plurale.api.entidades.Usuario;
import br.com.plurale.api.repositories.UsuarioRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class ConfiguracaoSeguranca {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // =====================================================
    // CORS
    // =====================================================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuracao = new CorsConfiguration();

        configuracao.setAllowedOrigins(
                List.of(
                        "http://localhost:5173",
                        "https://plurale.vercel.app"
                )
        );

        configuracao.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuracao.setAllowedHeaders(
                List.of("*")
        );

        configuracao.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource origem =
                new UrlBasedCorsConfigurationSource();

        origem.registerCorsConfiguration("/**", configuracao);

        return origem;
    }

    // =====================================================
    // VALIDAÇÃO DO JWT E SITUAÇÃO DA CONTA
    // =====================================================

    @Bean
    public JwtDecoder jwtDecoder(
            @Value("${plurale.jwt.secret}") String segredo,
            UsuarioRepository usuarioRepository) {

        byte[] chaveBytes = Base64.getDecoder().decode(segredo);

        SecretKey chave = new SecretKeySpec(
                chaveBytes,
                "HmacSHA256"
        );

        OAuth2TokenValidator<Jwt> validadorConta = jwt -> {

            try {
                Long usuarioId = Long.valueOf(jwt.getSubject());

                return usuarioRepository.findById(usuarioId)
                        .filter(usuario ->
                                Boolean.TRUE.equals(usuario.getAtivo()))
                        .map(usuario ->
                                OAuth2TokenValidatorResult.success())
                        .orElseGet(() ->
                                OAuth2TokenValidatorResult.failure(
                                        new OAuth2Error(
                                                "invalid_token",
                                                "Conta inexistente ou desativada.",
                                                null
                                        )
                                ));

            } catch (NumberFormatException erro) {

                return OAuth2TokenValidatorResult.failure(
                        new OAuth2Error(
                                "invalid_token",
                                "Identificação do usuário inválida.",
                                null
                        )
                );
            }
        };

        NimbusJwtDecoder decoder = NimbusJwtDecoder
                .withSecretKey(chave)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();

        decoder.setJwtValidator(
                new DelegatingOAuth2TokenValidator<>(
                        JwtValidators.createDefault(),
                        validadorConta
                )
        );

        return decoder;
    }

    // =====================================================
    // CONFIGURAÇÃO DE ACESSO
    // =====================================================

    @Bean
    public SecurityFilterChain configurarAcesso(HttpSecurity http)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .cors(Customizer.withDefaults())

            .sessionManagement(sessao ->
                sessao.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(autorizacao -> autorizacao

                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/usuarios/cadastro",
                    "/api/autenticacao/login",
                    "/api/recuperacao-senha/solicitar",
                    "/api/recuperacao-senha/redefinir"
                ).permitAll()

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/status",
                    "/api/categorias",
                    "/api/categorias/**",
                    "/api/negocios",
                    "/api/produtos-servicos/negocio/**"
                ).permitAll()

                .requestMatchers(
                    "/uploads/**",
                    "/uploads-produtos-servicos/**"
                ).permitAll()

                .requestMatchers("/error").permitAll()
                .anyRequest().authenticated()
            )

            .oauth2ResourceServer(oauth2 ->
                oauth2.jwt(Customizer.withDefaults())
            );

        return http.build();
    }
}
