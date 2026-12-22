export type Question = {
  prompt: string
  code: string
  answer: string
  distractors: [string, string]
  why: string
}

function question(prompt: string, code: string, answer: string, wrong1: string, wrong2: string, why: string): Question {
  return { prompt, code, answer, distractors: [wrong1, wrong2], why }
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
        'Começamos com 8. O -= retira 3 e deixa 5. O += soma 2 ao valor atual, chegando a 7.',
      ),
      question(
        'O regador vai ligar?',
        'int umidade = 30;\nboolean ligar = umidade < 30;',
        'Não',
        'Sim',
        'Erro de compilação',
        '30 é igual ao limite. Para incluir o próprio 30 na condição, use umidade <= 30.',
      ),
      question(
        'Quantos vasos completos é possível montar?',
        'int mudas = 11;\nint vasos = mudas / 3;',
        '3',
        '4',
        '3,67',
        'Os dois operandos são inteiros, então a divisão descarta a parte fracionária. Sobram 2 mudas, o resto de 11 % 3.',
      ),
      question(
        'O portão vai abrir?',
        'boolean domingo = true;\nboolean temChave = true;\nboolean abrir = !domingo || temChave;',
        'Sim',
        'Não',
        'Não compila',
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
        'Os valores de i no corpo do laço são 0, 1, 2 e 3. O teste falha quando i chega a 4.',
      ),
      question(
        'Com quanta bateria eu paro?',
        'int bateria = 7;\nwhile (bateria > 2) {\n  bateria -= 2;\n}',
        '1',
        '2',
        '3',
        'A bateria passa por 7, 5, 3 e 1. Com 3 a condição ainda é verdadeira, então o motor roda mais uma vez.',
      ),
      question(
        'O que aparece no visor?',
        'for (int i = 2; i <= 6; i += 2) {\n  System.out.print(i);\n}',
        '246',
        '24',
        '23456',
        'O incremento salta de dois em dois e <= inclui o 6. print não coloca espaço nem quebra de linha.',
      ),
      question(
        'Quantos sinais envio?',
        'int sinais = 0;\nfor (int i = 1; i <= 5; i++) {\n  if (i == 3) break;\n  sinais++;\n}',
        '2',
        '3',
        '5',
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
        'O primeiro índice é 0. A posição 1 aponta para o segundo item, o fio.',
      ),
      question(
        'Que valor o visor mostra?',
        'int[] carga = {4, 8, 6};\ncarga[0] = carga[2];\nSystem.out.print(carga[0]);',
        '6',
        '4',
        '8',
        'O programa lê o 6 na posição 2 e escreve esse valor na posição 0. O array passa a ser {6, 8, 6}.',
      ),
      question(
        'O que acontece ao executar?',
        'int[] leds = {1, 0, 1};\nSystem.out.print(leds[leds.length]);',
        'Índice inválido',
        'Mostra 1',
        'Mostra 0',
        'length vale 3, mas os índices válidos são 0, 1 e 2. Use leds[leds.length - 1] para ler o último elemento.',
      ),
      question(
        'Qual é a carga total?',
        'int[] pilhas = {3, 1, 5};\nint total = 0;\nfor (int p : pilhas) total += p;',
        '9',
        '5',
        '3',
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
        'O argumento 6 vira o valor do parâmetro x. O método devolve 6 multiplicado por 2.',
      ),
      question(
        'Qual é o retorno de eco(eco(2))?',
        'static int eco(int n) {\n  return n + 3;\n}',
        '8',
        '5',
        '10',
        'Resolva de dentro para fora. eco(2) devolve 5. Em seguida, eco(5) devolve 8.',
      ),
      question(
        'Qual chamada devolve 7?',
        'static int distancia(int fim, int inicio) {\n  return fim - inicio;\n}',
        'distancia(9, 2)',
        'distancia(2, 9)',
        'distancia(3, 4)',
        'A ordem importa. O primeiro argumento ocupa fim e o segundo ocupa inicio. A diferença 9 − 2 vale 7.',
      ),
      question(
        'O que teste(0) devolve?',
        'static String teste(int n) {\n  if (n > 0) return "verde";\n  return "azul";\n}',
        'azul',
        'verde',
        'Os dois',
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
        'ASC ordena do menor para o maior. LIMIT 1 mantém apenas o livro de 80 páginas.',
      ),
      question(
        'Quantos livros entram na contagem?',
        'SELECT COUNT(*) FROM livros\nWHERE ano >= 2020;\n-- Anos: 2018, 2020, 2024',
        '2',
        '1',
        '3',
        'O filtro inclui o próprio ano de 2020 e todos os anos posteriores. COUNT(*) conta as duas linhas restantes.',
      ),
      question(
        'Como encontrar os livros sem autor registrado?',
        'SELECT titulo FROM livros\nWHERE ___;',
        'autor IS NULL',
        'autor = NULL',
        "autor = ''",
        'IS NULL testa a ausência de um valor. Comparar com = NULL produz um resultado desconhecido. Uma string vazia é um valor.',
      ),
      question(
        'Quantas linhas voltam?',
        'SELECT DISTINCT tema FROM livros;\n-- Temas: Java, SQL, Java, Java',
        '2',
        '3',
        '4',
        'DISTINCT elimina repetições no resultado. Sobram os temas Java e SQL.',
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
