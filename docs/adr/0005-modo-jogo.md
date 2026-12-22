# 0005 — Modo jogo: simulação de vida numa escola de desenvolvimento

**Status:** aceita (2026-11-01); revisada no mesmo dia: a escola passou a ser a única interface

**Contexto:** a dupla quer que estudar pareça um jogo de simulação de vida em que se começa numa escola
e se avança por contextos de carreira. O mundo é **original**: usamos convenções do gênero (escola,
rotina, mentores, mapa explorável), sem copiar personagens, cenários, mecânicas ou arte de jogos existentes.

**Decisão:**

- A escola é a **única interface** depois do login (decisão da dupla). Ela é uma camada de apresentação
  sobre o mesmo backend: aulas são as missões. O que antes era do modo painel foi para dentro do jogo:
  progresso e atalho "Aula de hoje" na barra superior, "Ficha do aluno" (perfil) e "Sair".
- Acessibilidade sem depender de andar pelo mapa: o atalho "Aula de hoje" abre o caderno direto, e
  caderno, diálogos e ficha são HTML acessível por teclado e leitor de tela.
- **Phaser 4** (motor 2D no navegador), carregado sob demanda na rota `/jogo`.
- Mapas descritos em texto (`features/game/world/`) e validados por testes (todo personagem alcançável).
  Migrar para o Tiled quando os mapas crescerem.
- **Direção de arte:** pixel art aconchegante em perspectiva de três quartos, com prédios vistos de frente
  (telhado, fachada, janelas acesas), interiores como cenas próprias ligadas por portas, objetos e
  personagens ordenados pela base (o jogador passa atrás de árvores e postes), sombras suaves, contorno
  escuro de 1 px, personagens 16×24 com caminhada em 4 direções, água animada, lampiões com brilho,
  partículas, tom quente e vinheta na câmera, retratos nos diálogos. São convenções do gênero; personagens,
  cenários e desenhos são originais.
- Arte provisória desenhada por código (`phaser/textures.ts`). O salto final de qualidade exige arte feita
  à mão (pacote licenciado ou artista); a troca só precisa registrar as mesmas chaves de textura a partir
  de imagens.
- Diálogos, aulas e qualquer texto ficam em React, fora do canvas, para ser acessíveis.
- Prioridade para computador (teclado), com controles de toque (direcional e balão de ação) e zoom
  menor em telas estreitas para o celular funcionar.
- Presença do parceiro **em tempo real** (decisão da dupla), a implementar com a Fase 4. Exige servidor
  WebSocket e hospedagem compartilhada.

**Progressão por contextos (rascunho):** Escola Técnica → Estágio → Startup → Empresa de grande escala →
Liderança técnica. Novas áreas abrem por evidência de domínio, nunca por XP acumulado, e com caminhos
alternativos.

**Consequências:** custo maior em conteúdo e arte; o chunk do jogo tem ~360 kB gzip (só para quem abre a
Escola). Testes automatizados cobrem a lógica do mundo e os diálogos; o comportamento no canvas é
verificado com um roteiro de navegador sem interface (Playwright) usando um gancho de posição que só
existe em desenvolvimento.

## Atualização da escola e dos treinos

O jogo abre na raiz após a autenticação. A rota antiga `/jogo` redireciona para ela.
O Phaser usa o renderizador Canvas e fica em um pacote próprio. A tela de entrada
reaproveita as funções de desenho sem inicializar o motor. As texturas de 20×26 dos
personagens, as fachadas e o jardim são gerados pelos módulos em `features/game/phaser`.
A câmera adapta o enquadramento ao espaço disponível, sem vinheta.

O clique calcula o caminho no mesmo mapa que define as colisões. A rota termina ao lado
do personagem ou na porta escolhida. O teclado e o direcional interrompem a caminhada.
Os diálogos, o clube e o caderno continuam em HTML.

Os treinos em `features/game/duels.ts` são opcionais. Cada rival tem um tema, alternativas
e explicações. A resposta correta fica no cliente e serve apenas à prática. As estrelas
salvas por conta no navegador desbloqueiam o companheiro Pí. Notas, provas, projetos e
desbloqueio de níveis continuam sob responsabilidade do servidor.
