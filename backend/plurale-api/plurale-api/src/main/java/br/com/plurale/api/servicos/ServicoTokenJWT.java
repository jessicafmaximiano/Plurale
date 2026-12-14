package br.com.plurale.api.servicos;

import java.time.Instant;
import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Service;

import com.nimbusds.jose.jwk.source.ImmutableSecret;

@Service
public class ServicoTokenJWT {

    private final JwtEncoder jwtEncoder;
    private final long validadeToken;

    public ServicoTokenJWT(
            @Value("${plurale.jwt.secret}") String segredo,
            @Value("${plurale.jwt.expiration}") long validadeToken) {

        byte[] chaveBytes = Base64.getDecoder().decode(segredo);

        SecretKey chave = new SecretKeySpec(
                chaveBytes,
                "HmacSHA256"
        );


        this.jwtEncoder = new NimbusJwtEncoder(
                new ImmutableSecret<>(chave)
        );

        this.validadeToken = validadeToken;
    }

    public String gerarToken(Long usuarioId, String email) {

        Instant agora = Instant.now();

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("plurale-api")
                .subject(usuarioId.toString())
                .issuedAt(agora)
                .expiresAt(agora.plusMillis(validadeToken))
                .claim("email", email)
                .build();

        JwsHeader cabecalho = JwsHeader
                .with(MacAlgorithm.HS256)
                .build();

        return jwtEncoder.encode(
                JwtEncoderParameters.from(cabecalho, claims)
        ).getTokenValue();
    }
}
