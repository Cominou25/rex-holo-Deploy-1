export default async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  if (request.method !== 'POST') {
    return Response.json({ error: 'Méthode non autorisée.' }, { status: 405 });
  }

  const apiKey = Netlify.env.get('OPENAI_API_KEY');
  if (!apiKey) {
    return Response.json({ error: 'Clé OpenAI non configurée sur Netlify.' }, { status: 500 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'JSON invalide.' }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return Response.json({ error: 'Messages invalides.' }, { status: 400 });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: body.messages,
        temperature: 0.85,
        max_tokens: 350
      })
  });

    const data = await response.json();
    if (!response.ok) {
      return Response.json({ error: data.error?.message || 'Erreur OpenAI.' }, { status: response.status });
    }

    const message = data.choices?.[0]?.message?.content;
    if (!message) {
      return Response.json({ error: 'Luciana n’a pas pu générer de réponse.' }, { status: 502 });
    }

    return Response.json({ message });
  } catch {
    return Response.json({ error: 'Connexion à OpenAI impossible.' }, { status: 500 });
  }
};
