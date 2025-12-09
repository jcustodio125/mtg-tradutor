export const loadingMessages = [
  "🎴 Traduzindo as cartas...",
  "🔮 Invocando o Google Tradutor...",
  "📚 Consultando o glossário de MTG...",
  "🌐 Baixando dados do Scryfall...",
  "🔥 Quase lá, aguenta firme!",
  "🎪 Fazendo mágica com as cartas...",
  "🌟 Polindo os detalhes finais...",
  "🧙 Consultando o mago Felix sobre o que fazer…",
  "🤖 Esperando o ChatGPT decidir o próximo passo da minha vida…",
  "📦 Fazendo fetch, mas sem levar 3 de dano…",
  "🌀 Embaralhando o grimório 4 vezes por garantia…",
  "🔍 Procurando terrenos… nada ainda…",
  "⭐ Desvirando permanentes imaginárias…",
  "📈 Gerando estatísticas que ninguém pediu…",
  "🎲 Rolando o dado, mesmo que não precise…",
  "🔁 Repetindo esse processo até funcionar por magia…",
  "💾 Salvando como 'versão_final_definitiva_05_agora_vai.json'…",
  "🐛 Caçando bugs com uma espada 1/1 Iniciativa…",
  "🪤 Laçando goblins travessos ao código…",
  "🌈 Aplicando efeitos cromáticos que consomem 20GB de RAM…",
  "❄️ Chamando Jace pra ver se isso faz sentido…",
  "🎤 Vocês não vão acreditar no que deu errado dessa vez…",
  "🧷 Consertando gambiarra nível 9…",
  "🧱 Construindo muralha 0/8 pra ganhar tempo…",
  "📜 Lendo patch notes arcanos…",
  "🛰️ Sincronizando com o servidor de outra dimensão…",
  "🦄 Invocando unicórnio porque ninguém aqui sabe mais o que tá fazendo…",
  "🧩 Testando combinações aleatórias…",
  "🛠️ Convertendo 'funciona no meu PC' em 'funciona no seu PC'…",
  "🐈 Se recuperando da surra do deck de Gatos de Juvia",
  "🥸 Esperando João Pedro terminar de ler a Torre de Comando..."
]

export const getRandomMessage = () => {
  return loadingMessages[Math.floor(Math.random() * loadingMessages.length)]
}
