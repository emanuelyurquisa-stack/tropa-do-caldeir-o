const { MongoClient } = require('mongodb');

let cachedDb = null;

async function connectToDatabase(uri) {
  if (cachedDb) return cachedDb;
  
  const client = await MongoClient.connect(uri);
  cachedDb = client.db('nutrivota'); 
  return cachedDb;
}

exports.handler = async (event, context) => {
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, body: "Método não permitido" };
  }

  try {
    const db = await connectToDatabase(process.env.MONGODB_URI);
    const votesCollection = db.collection('votes');

    // Busca todos os registros de votos salvos no banco
    const votes = await votesCollection.find({}).toArray();

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(votes),
    };
  } catch (error) {
    console.error("Erro ao buscar votos do MongoDB:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Erro interno ao buscar resultados dos votos." }),
    };
  }
};