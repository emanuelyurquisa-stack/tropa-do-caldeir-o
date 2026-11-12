const { MongoClient } = require('mongodb');

let cachedDb = null;

async function connectToDatabase(uri) {
  if (cachedDb) return cachedDb;
  
  const client = await MongoClient.connect(uri);
  // Garanta que 'nutrivota' seja o nome do seu banco de dados no MongoDB Atlas
  cachedDb = client.db('nutrivota'); 
  return cachedDb;
}

exports.handler = async (event, context) => {
  // 1. Apenas aceita requisições POST
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Método não permitido" };
  }

  // 2. Verificação de Segurança (Netlify Identity)
  const { user } = context.clientContext;
  if (!user) {
    return {
      statusCode: 401,
      body: JSON.stringify({ error: "Acesso negado. Faça login para votar." }),
    };
  }

  try {
    const { day, optionId, studentClass } = JSON.parse(event.body);

    if (!day || !optionId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Dados incompletos (dia e opção são obrigatórios)." }),
      };
    }

    const userEmail = user.email;
    const userName = user.user_metadata?.full_name || userEmail.split('@')[0];

    // 3. Conexão ao Banco de Dados
    const db = await connectToDatabase(process.env.MONGODB_URI);
    const votesCollection = db.collection('votes');

    // 4. Regra de Negócio (Upsert): 1 voto por aluno por dia da semana
    const filter = { userEmail, day };
    const update = { 
      $set: { 
        userName,
        userEmail,
        studentClass: studentClass || user.user_metadata?.student_class || 'Não informada',
        day,
        optionId,
        updatedAt: new Date() 
      } 
    };
    const options = { upsert: true };

    await votesCollection.updateOne(filter, update, options);

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Voto computado e salvo no MongoDB com sucesso!" }),
    };

  } catch (error) {
    console.error("Erro no servidor/banco de dados:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Erro interno no servidor ao salvar o voto." }),
    };
  }
};