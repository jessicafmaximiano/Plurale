package br.com.plurale.api.repositories;

import br.com.plurale.api.entidades.ProdutoServico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProdutoServicoRepository extends JpaRepository<ProdutoServico, Long> {

    List<ProdutoServico> findByNegocioIdAndDisponivelTrue(Long negocioId);

    List<ProdutoServico> findByTipoAndDisponivelTrue(ProdutoServico.Tipo tipo);

    List<ProdutoServico> findByNegocioId(Long negocioId);

    List<ProdutoServico> findByNegocioIdAndNegocioUsuarioId(
        Long negocioId,
        Long usuarioId
    );

    // Verifica se algum produto ou serviço ainda utiliza determinada imagem.
    boolean existsByImagemUrl(String imagemUrl);
}
