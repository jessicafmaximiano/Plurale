package br.com.plurale.api.configuracoes;

import java.util.Base64;
import java.util.List;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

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
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class ConfiguracaoSeguranca {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Configuração CORS para React local e publicado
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

    @Bean
    public JwtDecoder jwtDecoder(
            @Value("${plurale.jwt.secret}") String segredo) {

        byte[] chaveBytes = Base64.getDecoder().decode(segredo);

        SecretKey chave = new SecretKeySpec(
                chaveBytes,
                "HmacSHA256"
        );

        return NimbusJwtDecoder
                .withSecretKey(chave)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
    }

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
