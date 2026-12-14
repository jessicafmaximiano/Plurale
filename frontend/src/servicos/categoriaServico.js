import API_URL from './api';

export async function listarCategorias() {
    const resposta = await fetch(`${API_URL}/categorias`);

    if (!resposta.ok) {
        throw new Error('Não foi possível carregar as categorias.');
    }

    return await resposta.json();
}
