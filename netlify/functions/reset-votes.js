


const { MongoClient } = require('mongodb');

let cachedDb = null;

async function connectToDatabase(uri) {
  if (cachedDb) return cachedDb;
  
  const client = await MongoClient.connect(uri);
  cachedDb = client.db('nutrivota'); 
  return cachedDb;
}

exports.handler = async (event, context) => {
  if (event.httpMethod !== "POST" && event.httpMethod !== "DELETE") {
    return { statusCode: 405, body: "Método não permitido" };
  }

  // Verificação básica de autenticação do operador
  const { user } = context.clientContext;
  if (!user) {
    return {
      statusCode: 401,
      body: JSON.stringify({ error: "Acesso negado. Apenas administradores logados podem limpar a votação." }),
    };
  }

  try {
    const db = await connectToDatabase(process.env.MONGODB_URI);
    const votesCollection = db.collection('votes');

    // Limpa toda a coleção de votos
    await votesCollection.deleteMany({});

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Todas as votações da semana foram zeradas com sucesso!" }),
    };
  } catch (error) {
    console.error("Erro ao resetar votos no MongoDB:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Erro interno ao limpar os votos no banco." }),
    };
  }
};