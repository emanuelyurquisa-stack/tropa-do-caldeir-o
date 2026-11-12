// js/api.js

/**
 * Envia o voto selecionado pelo aluno para a Serverless Function / MongoDB
 */
async function submitVoteAPI(day, optionId, studentClass) {
  const user = window.netlifyIdentity ? netlifyIdentity.currentUser() : null;
  
  if (!user) {
    throw new Error("Você precisa estar logado para votar!");
  }

  // Gera o token JWT seguro do utilizador
  const token = await user.jwt();

  const response = await fetch('/.netlify/functions/cast-vote', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` 
    },
    body: JSON.stringify({ day, optionId, studentClass })
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Erro ao registrar voto.");
  }

  return result;
}

/**
 * Busca todos os votos salvos no MongoDB
 */
async function fetchVotesAPI() {
  const response = await fetch('/.netlify/functions/get-results');
  if (!response.ok) {
    throw new Error("Erro ao carregar votações do banco de dados.");
  }
  return await response.json();
}

/**
 * Zera todas as votações da semana no banco de dados (Apenas Admin)
 */
async function resetVotesAPI() {
  const user = window.netlifyIdentity ? netlifyIdentity.currentUser() : null;
  
  if (!user) {
    throw new Error("Acesso negado. Faça login de administrador.");
  }

  const token = await user.jwt();

  const response = await fetch('/.netlify/functions/reset-votes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Erro ao zerar os votos.");
  }

  return result;
}