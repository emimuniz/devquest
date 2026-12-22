export type Question = {
  prompt: string
  code: string
  answer: string
  distractors: [string, string, string]
  why: string
}

function question(
  prompt: string,
  code: string,
  answer: string,
  wrong1: string,
  wrong2: string,
  wrong3: string,
  why: string,
): Question {
  return { prompt, code, answer, distractors: [wrong1, wrong2, wrong3], why }
}

/** Treinos independentes do banco de questões das provas. */
export const DUELS = {
  logic: {
    title: 'Lógica no jardim',
    topic: 'Java · Variáveis e condições',
    questions: [
      question(
        'Quantas sementes sobraram?',
        'int sementes = 8;\nsementes -= 3;\nsementes += 2;',
        '7',
        '5',
        '13',
        '10',
        'Começamos com 8. O -= retira 3 e deixa 5. O += soma 2 ao valor atual, chegando a 7.',
      ),
      question(
        'O regador vai ligar?',
        'int umidade = 30;\nboolean ligar = umidade < 30;',
        'Não',
        'Sim',
        'Erro de compilação',
        'Erro em execução',
        '30 é igual ao limite. Para incluir o próprio 30 na condição, use umidade <= 30.',
      ),
      question(
        'Quantos vasos completos é possível montar?',
        'int mudas = 11;\nint vasos = mudas / 3;',
        '3',
        '4',
        '3,67',
        '2',
        'Os dois operandos são inteiros, então a divisão descarta a parte fracionária. Sobram 2 mudas, o resto de 11 % 3.',
      ),
      question(
        'O portão vai abrir?',
        'boolean domingo = true;\nboolean temChave = true;\nboolean abrir = !domingo || temChave;',
        'Sim',
        'Não',
        'Não compila',
        'Depende do horário',
        'O ! inverte domingo para false. No OU lógico (||), basta um lado verdadeiro. A chave permite entrar.',
      ),
    ],
  },
  loops: {
    title: 'Motores em ação',
    topic: 'Java · Repetições',
    questions: [
      question(
        'Quantos passos dou?',
        'int passos = 0;\nfor (int i = 0; i < 4; i++) {\n  passos++;\n}',
        '4',
        '3',
        '5',
        '0',
        'Os valores de i no corpo do laço são 0, 1, 2 e 3. O teste falha quando i chega a 4.',
      ),
      question(
        'Com quanta bateria eu paro?',
        'int bateria = 7;\nwhile (bateria > 2) {\n  bateria -= 2;\n}',
        '1',
        '2',
        '3',
        '-1',
        'A bateria passa por 7, 5, 3 e 1. Com 3 a condição ainda é verdadeira, então o motor roda mais uma vez.',
      ),
      question(
        'O que aparece no visor?',
        'for (int i = 2; i <= 6; i += 2) {\n  System.out.print(i);\n}',
        '246',
        '24',
        '23456',
        '2468',
        'O incremento salta de dois em dois e <= inclui o 6. print não coloca espaço nem quebra de linha.',
      ),
      question(
        'Quantos sinais envio?',
        'int sinais = 0;\nfor (int i = 1; i <= 5; i++) {\n  if (i == 3) break;\n  sinais++;\n}',
        '2',
        '3',
        '5',
        '4',
        'Só 1 e 2 aumentam o contador. Quando i vale 3, break encerra o laço antes de sinais++.',
      ),
    ],
  },
  arrays: {
    title: 'Peças da oficina',
    topic: 'Java · Arrays',
    questions: [
      question(
        'Qual peça sai da estante?',
        'String[] pecas = {"led", "fio", "motor"};\nSystem.out.print(pecas[1]);',
        'fio',
        'led',
        'motor',
        'Índice inválido',
        'O primeiro índice é 0. A posição 1 aponta para o segundo item, o fio.',
      ),
      question(
        'Que valor o visor mostra?',
        'int[] carga = {4, 8, 6};\ncarga[0] = carga[2];\nSystem.out.print(carga[0]);',
        '6',
        '4',
        '8',
        '0',
        'O programa lê o 6 na posição 2 e escreve esse valor na posição 0. O array passa a ser {6, 8, 6}.',
      ),
      question(
        'O que acontece ao executar?',
        'int[] leds = {1, 0, 1};\nSystem.out.print(leds[leds.length]);',
        'Índice inválido',
        'Mostra 1',
        'Mostra 0',
        'Mostra 3',
        'length vale 3, mas os índices válidos são 0, 1 e 2. Use leds[leds.length - 1] para ler o último elemento.',
      ),
      question(
        'Qual é a carga total?',
        'int[] pilhas = {3, 1, 5};\nint total = 0;\nfor (int p : pilhas) total += p;',
        '9',
        '5',
        '3',
        '6',
        'O laço percorre os valores, não os índices. A soma parcial vai de 0 a 3, depois 4 e finalmente 9.',
      ),
    ],
  },
  methods: {
    title: 'Sensor de retornos',
    topic: 'Java · Métodos',
    questions: [
      question(
        'Quanto vale dobro(6)?',
        'static int dobro(int x) {\n  return x * 2;\n}',
        '12',
        '8',
        '6',
        '36',
        'O argumento 6 vira o valor do parâmetro x. O método devolve 6 multiplicado por 2.',
      ),
      question(
        'Qual é o retorno de eco(eco(2))?',
        'static int eco(int n) {\n  return n + 3;\n}',
        '8',
        '5',
        '10',
        '11',
        'Resolva de dentro para fora. eco(2) devolve 5. Em seguida, eco(5) devolve 8.',
      ),
      question(
        'Qual chamada devolve 7?',
        'static int distancia(int fim, int inicio) {\n  return fim - inicio;\n}',
        'distancia(9, 2)',
        'distancia(2, 9)',
        'distancia(3, 4)',
        'distancia(7, 1)',
        'A ordem importa. O primeiro argumento ocupa fim e o segundo ocupa inicio. A diferença 9 − 2 vale 7.',
      ),
      question(
        'O que teste(0) devolve?',
        'static String teste(int n) {\n  if (n > 0) return "verde";\n  return "azul";\n}',
        'azul',
        'verde',
        'Os dois',
        'Nenhuma cor',
        'Zero não é maior que zero. A primeira instrução return é pulada e a segunda encerra o método com azul.',
      ),
    ],
  },
  sql: {
    title: 'Biblioteca da Bia',
    topic: 'SQL · Consultas',
    questions: [
      question(
        'Qual livro aparece primeiro?',
        'SELECT titulo FROM livros\nORDER BY paginas ASC LIMIT 1;\n-- Lua: 90, Mar: 80, Sol: 120',
        'Mar',
        'Lua',
        'Sol',
        'Nenhum livro',
        'ASC ordena do menor para o maior. LIMIT 1 mantém apenas o livro de 80 páginas.',
      ),
      question(
        'Quantos livros entram na contagem?',
        'SELECT COUNT(*) FROM livros\nWHERE ano >= 2020;\n-- Anos: 2018, 2020, 2024',
        '2',
        '1',
        '3',
        '0',
        'O filtro inclui o próprio ano de 2020 e todos os anos posteriores. COUNT(*) conta as duas linhas restantes.',
      ),
      question(
        'Como encontrar os livros sem autor registrado?',
        'SELECT titulo FROM livros\nWHERE ___;',
        'autor IS NULL',
        'autor = NULL',
        "autor = ''",
        'autor IS NOT NULL',
        'IS NULL testa a ausência de um valor. Comparar com = NULL produz um resultado desconhecido. Uma string vazia é um valor.',
      ),
      question(
        'Quantas linhas voltam?',
        'SELECT DISTINCT tema FROM livros;\n-- Temas: Java, SQL, Java, Java',
        '2',
        '3',
        '4',
        '1',
        'DISTINCT elimina repetições no resultado. Sobram os temas Java e SQL.',
      ),
    ],
  },
  css: {
    title: 'Galeria de cores',
    topic: 'CSS · Flexbox',
    questions: [
      question(
        'Onde ficam os quadros em uma linha da esquerda para a direita?',
        '.galeria { display: flex;\n  justify-content: flex-end; }',
        'À direita',
        'À esquerda',
        'No centro',
        'Em uma coluna',
        'O eixo principal segue a linha. flex-end agrupa os quadros no final dela, à direita.',
      ),
      question(
        'Qual valor deixa o primeiro e o último quadro nas bordas e divide o espaço entre eles?',
        '.galeria { display: flex;\n  justify-content: ___; }',
        'space-between',
        'center',
        'space-around',
        'flex-start',
        'space-between distribui a sobra só entre os quadros. space-around também reserva espaço nas extremidades.',
      ),
      question(
        'Os quadros estão em coluna. Em qual eixo o grupo fica centralizado?',
        'display: flex;\nflex-direction: column;\njustify-content: center;\n/* escrita horizontal */',
        'Vertical',
        'Horizontal',
        'Nos dois',
        'Em nenhum',
        'column muda o eixo principal para vertical. justify-content continua atuando nesse eixo.',
      ),
      question(
        'Quanto espaço as duas lacunas ocupam juntas?',
        '/* 3 quadros na mesma linha */\ndisplay: flex;\ngap: 8px;',
        '16px',
        '24px',
        '8px',
        '32px',
        'Há uma lacuna entre cada par de vizinhos e nenhuma nas pontas. São 8 + 8 pixels.',
      ),
      question(
        'Qual propriedade centraliza os quadros no eixo transversal?',
        'display: flex;\nflex-direction: row;\n___: center;',
        'align-items',
        'justify-content',
        'gap',
        'flex-direction',
        'align-items alinha os itens no eixo transversal. Numa linha horizontal, ele é vertical.',
      ),
    ],
  },
  python: {
    title: 'Safra de maçãs',
    topic: 'Python · Laços e listas',
    questions: [
      question(
        'Quantas maçãs chegam à cesta?',
        'cesta = 0\nfor i in range(3):\n    cesta += 2\nprint(cesta)',
        '6',
        '3',
        '8',
        '2',
        'range(3) gera 0, 1 e 2. Cada uma das três voltas acrescenta duas maçãs à cesta.',
      ),
      question(
        'Quais árvores serão visitadas?',
        'for arvore in range(2, 5):\n    print(arvore)',
        '2, 3 e 4',
        '2, 3, 4 e 5',
        '3, 4 e 5',
        '0 e 1',
        'O início entra na sequência, mas o limite final fica de fora. A última árvore é a de número 4.',
      ),
      question(
        'Quantos frutos tem a segunda cesta?',
        'cestas = [5, 8, 3]\nprint(cestas[1])',
        '8',
        '5',
        '3',
        '16',
        'A primeira posição é 0. O índice 1 acessa o segundo valor, 8.',
      ),
      question(
        'Quanto vale o total no fim da colheita?',
        'total = 1\nfor lote in [2, 4, 3]:\n    total += lote',
        '10',
        '9',
        '4',
        '3',
        'A cesta já tinha uma maçã. Somando os lotes, o total passa por 3, 7 e 10.',
      ),
      question(
        'Quantas cestas há depois do último lote?',
        'cestas = [3, 5]\ncestas.append(2)\nprint(len(cestas))',
        '3',
        '10',
        '2',
        '5',
        'append coloca outro elemento no final. len conta as três cestas, enquanto sum somaria os frutos.',
      ),
    ],
  },
  git: {
    title: 'Entrega especial',
    topic: 'Git · Histórico e envio',
    questions: [
      question(
        'Como preparar apenas o mapa para o próximo commit?',
        'Arquivos alterados\n  mapa.txt\n  carta.txt',
        'git add mapa.txt',
        'git add .',
        'git push',
        'git status',
        'git add com o nome do arquivo seleciona só aquela mudança. O ponto incluiria também a carta desta pasta.',
      ),
      question(
        'O mapa está preparado. Qual comando registra essa versão localmente?',
        'git add mapa.txt',
        'git commit -m "Ponte nova"',
        'git status',
        'git push',
        'git log',
        'O commit grava no histórico local uma versão do que foi preparado. A mensagem explica a mudança.',
      ),
      question(
        'Qual comando envia os commits da branch vila para o servidor?',
        'Remoto: origin\nBranch: vila',
        'git push origin vila',
        'git fetch origin',
        'git add vila',
        'git switch vila',
        'push envia os commits para o repositório remoto. fetch traz as novidades do servidor.',
      ),
      question(
        'Qual versão do mapa entra nesse commit?',
        'Editei o mapa para a versão 2\ngit add mapa.txt\nEditei o mapa para a versão 3\ngit commit -m "Mapa"',
        'Versão 2',
        'Versão 3',
        'As duas',
        'Nenhuma',
        'add preparou a versão 2. Para incluir a edição seguinte seria preciso executar add novamente antes de confirmar.',
      ),
      question(
        'Como conferir mudanças preparadas e pendentes sem alterar os arquivos?',
        'Antes da entrega, confira a pasta.',
        'git status',
        'git add .',
        'git commit',
        'git push',
        'status mostra alterações preparadas, pendentes e arquivos novos que o Git ainda não acompanha.',
      ),
    ],
  },
  binary: {
    title: 'Luzes da ponte',
    topic: 'Computação · Binário',
    questions: [
      question(
        'Qual número o sinal representa?',
        'Peso   8 4 2 1\nLuzes  1 0 1 0',
        '10',
        '5',
        '8',
        '12',
        'Só contam os pesos acesos. O primeiro vale 8 e o terceiro vale 2. Juntos formam 10.',
      ),
      question(
        'Como enviar o número 7?',
        'Peso   8 4 2 1',
        '0111',
        '1110',
        '1000',
        '0101',
        'Somando 4, 2 e 1 temos 7. A luz de peso 8 permanece apagada.',
      ),
      question(
        'Qual é o maior valor sem sinal com quatro luzes?',
        'Peso   8 4 2 1',
        '15',
        '16',
        '8',
        '4',
        'Com tudo aceso a soma é 8 + 4 + 2 + 1 = 15. Há 16 combinações porque o zero também conta.',
      ),
      question(
        'Que sinal vem logo depois de 0011 na contagem?',
        '0000 → 0001 → 0010 → 0011 → ?',
        '0100',
        '0111',
        '0010',
        '1000',
        '0011 vale 3. Para representar 4, apague as duas últimas luzes e acenda apenas a de peso 4.',
      ),
      question(
        'Quanto o valor aumenta ao acender a segunda luz da esquerda?',
        'Peso   8 4 2 1\nAntes  1 0 0 1\nDepois 1 1 0 1',
        '4',
        '1',
        '2',
        '8',
        'A única posição que mudou vale 4. O sinal passa de 9 para 13.',
      ),
    ],
  },
}

export type DuelId = keyof typeof DUELS

function shuffled<T>(items: T[]) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function deal(id: DuelId) {
  return shuffled(DUELS[id].questions)
    .slice(0, 3)
    .map((q) => ({
      ...q,
      options: shuffled([q.answer, ...q.distractors]),
    }))
}
