package br.com.plurale.api.repositories;

import br.com.plurale.api.entidades.Negocio;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NegocioRepository extends JpaRepository<Negocio, Long> {

    // Lista negócios ativos de empreendedores com contas ativas
    List<Negocio> findByAtivoTrueAndUsuario_AtivoTrue();

    // Lista todos os negócios ativos
    List<Negocio> findByAtivoTrue();

    // Busca negócios por categoria
    List<Negocio> findByCategoriaIdAndAtivoTrue(Long categoriaId);

    // Busca negócios por bairro
    List<Negocio> findByBairroContainingIgnoreCaseAndAtivoTrue(String bairro);

    // Busca negócios por nome
    List<Negocio> findByNomeContainingIgnoreCaseAndAtivoTrue(String nome);

    // Lista os negócios ativos do empreendedor
    List<Negocio> findByUsuario_IdAndAtivoTrue(Long usuarioId);

    // Busca um negócio ativo pertencente ao empreendedor
    Optional<Negocio> findByIdAndUsuario_IdAndAtivoTrue(
            Long negocioId,
            Long usuarioId
    );

    // Lista os negócios desativados do empreendedor
    List<Negocio> findByUsuario_IdAndAtivoFalse(Long usuarioId);

    // Busca um negócio desativado pertencente ao empreendedor
    Optional<Negocio> findByIdAndUsuario_IdAndAtivoFalse(
            Long negocioId,
            Long usuarioId
    );

    // Verifica se algum negócio ainda utiliza determinada imagem
    boolean existsByImagemUrl(String imagemUrl);
}
