package br.com.plurale.api.repositories;

import br.com.plurale.api.entidades.TokenRecuperacaoSenha;
import br.com.plurale.api.entidades.Usuario;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TokenRecuperacaoSenhaRepository
        extends JpaRepository<TokenRecuperacaoSenha, Long> {

    Optional<TokenRecuperacaoSenha> findByTokenHash(String tokenHash);

    void deleteAllByUsuario(Usuario usuario);
}

