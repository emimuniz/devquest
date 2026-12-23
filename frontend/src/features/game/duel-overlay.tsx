import { hasWorkshop } from './workshop-lessons'
import { Workshop } from './workshop'
import { useState } from 'react'
import { Check, ChevronRight, Crown, Lightbulb, RotateCcw, Star, Swords, X } from 'lucide-react'
import { rivals, type Club } from './use-club'
import { deal, DUELS, type DuelId } from './duels'
import { GameOverlay } from './game-overlay'
import { createPortraitDataUrl } from './phaser/characters'

const action =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-[#186562] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#194445]'
const panel = 'rounded-xl border-2 border-[#e0c497] bg-[#fffaf0] p-4 shadow-[0_3px_0_#ecd7b0]'

function Portrait({ id }: { id: DuelId }) {
  const [src] = useState(() => {
    const look = rivals.find((r) => r.id === id)?.look
    return look && createPortraitDataUrl(look)
  })
  return (
    src && (
      <img
        alt=""
        src={src}
        className="size-14 shrink-0 rounded-xl border-2 border-[#cf9555] bg-[#ffde96] object-contain [image-rendering:pixelated]"
      />
    )
  )
}

function Stars({ score }: { score: number }) {
  return (
    <span role="img" aria-label={score + ' de 3 estrelas'} className="flex gap-0.5 text-[#925420]">
      {[1, 2, 3].map((n) => (
        <Star key={n} aria-hidden className={n <= score ? 'size-5 fill-[#ffc241]' : 'size-5 opacity-30'} />
      ))}
    </span>
  )
}

export function DuelOverlay({ initial, onClose, club }: { initial?: DuelId; onClose: () => void; club: Club }) {
  const { scores, total, record, localOnly, wins, following, setFollowing } = club
  const [id, setId] = useState(initial)
  const [attempt, setAttempt] = useState(0)
  const reward =
    wins === 0
      ? 'Vença um duelo para ganhar a companhia do robô Pí.'
      : wins === rivals.length
        ? 'Você venceu todos os rivais! Pí agora deixa um rastro de estrelas.'
        : wins >= 5
          ? 'Pí dourado! Vença todos os rivais para liberar um rastro de estrelas.'
          : 'Pí desbloqueado! Vença cinco rivais para ganhar o Pí dourado.'

  return (
    <GameOverlay title="Clube de duelos" icon={<Swords aria-hidden className="size-5" />} onClose={onClose}>
      <div className="grid min-w-0 grid-cols-1 gap-4 rounded-2xl bg-[#fff2d6] p-3 text-[#283744] sm:p-6">
        {id ? (
          <Match
            reward={reward}
            key={id + attempt}
            id={id}
            onRecord={record}
            onRestart={() => setAttempt(attempt + 1)}
            onBack={() => setId(undefined)}
          />
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold">Escolha seu rival</h3>
              <span className="flex items-center gap-1 font-bold">
                <Star className="size-5 fill-[#ffc241]" />
                {total}/{rivals.length * 3}
              </span>
            </div>
            <p className="text-sm">
              São três rodadas. Cada acerto vale uma estrela. Se você errar, o rival marca o ponto. Vença com dois
              acertos ou mais! Uma estrela no mapa marca cada rival que você venceu.
            </p>
            <div className="flex flex-wrap items-center gap-2 rounded-lg bg-[#ffdf93] p-3 text-sm">
              <Crown className="size-5 text-[#844816]" aria-hidden />
              <b>
                {wins}/{rivals.length} rivais
              </b>
              <p className="min-w-40 flex-1">{reward}</p>
              {wins > 0 && (
                <button className={action} onClick={() => setFollowing(!following)}>
                  {following ? 'Dispensar Pí' : 'Chamar Pí'}
                </button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {rivals.map(({ id, name, location }) => (
                <button
                  key={id}
                  className={panel + ' grid grid-cols-[auto_1fr] items-center gap-3 text-left hover:border-[#297977]'}
                  onClick={() => setId(id)}
                >
                  <Portrait id={id} />
                  <span className="grid min-w-0">
                    <strong>
                      {name} · {DUELS[id].title}
                    </strong>
                    <span className="text-sm text-[#436568]">{DUELS[id].topic}</span>
                    <span className="text-xs">{location}</span>
                  </span>
                  <span className="col-span-2 flex items-center justify-between gap-2 text-xs font-bold text-[#186562]">
                    <Stars score={scores[id] ?? 0} />
                    {hasWorkshop(id) ? 'Oficina e duelo' : 'Duelo'}
                    <ChevronRight className="size-4" />
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
        <p className="text-xs text-[#725336]">
          {localOnly
            ? 'Armazenamento indisponível. Os recordes são temporários.'
            : 'Recordes salvos neste navegador para sua conta.'}{' '}
          O treino não altera o boletim.
        </p>
      </div>
    </GameOverlay>
  )
}

function Match({
  id,
  onRecord,
  onRestart,
  onBack,
  reward,
}: {
  reward: string
  id: DuelId
  onRecord: (id: DuelId, score: number) => void
  onRestart: () => void
  onBack: () => void
}) {
  const [practicing, setPracticing] = useState(() => hasWorkshop(id))
  const [cards] = useState(() => deal(id))
  const [round, setRound] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const question = cards[round]
  const score = answers.filter((value, i) => value === cards[i].answer).length
  const name = rivals.find((r) => r.id === id)?.name
  const picked = answers[round]
  const correct = picked === question?.answer
  function choose(option: string) {
    if (picked) return
    setAnswers([...answers, option])
    if (round === cards.length - 1) onRecord(id, score + Number(option === question.answer))
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Portrait id={id} />
        <div className="flex-1">
          <h3 className="font-extrabold">{DUELS[id].title}</h3>
          <p className="text-sm">
            {practicing ? (
              `Oficina com ${name}`
            ) : (
              <>
                Você{' '}
                <b>
                  {score} × {answers.length - score}
                </b>{' '}
                {name}
              </>
            )}
          </p>
        </div>
        {!practicing && <Stars score={score} />}
      </div>
      {practicing && hasWorkshop(id) ? (
        <Workshop id={id} start={() => setPracticing(false)} />
      ) : question ? (
        <section className="grid min-w-0 grid-cols-1 gap-3" key={round}>
          <p className="text-sm font-bold text-[#186562]">
            Rodada {round + 1} de 3 · {DUELS[id].topic}
          </p>
          <h4 className="text-lg font-bold">{question.prompt}</h4>
          <pre className="overflow-x-auto rounded-xl bg-[#193041] p-4 text-sm leading-relaxed text-[#98efda]">
            <code>{question.code}</code>
          </pre>
          <div className="grid gap-2 sm:grid-cols-2">
            {question.options.map((value, i) => {
              const right = picked && value === question.answer
              const wrong = picked === value && !right
              return (
                <button
                  key={value}
                  autoFocus={i === 0}
                  disabled={!!picked}
                  onClick={() => choose(value)}
                  className={
                    'flex items-center gap-3 rounded-lg border-2 p-3 text-left font-semibold ' +
                    (right
                      ? 'border-[#14745c] bg-[#cdf4ce]'
                      : wrong
                        ? 'border-[#af392e] bg-[#ffd5be]'
                        : 'border-[#e0c497] bg-white enabled:hover:border-teal-600')
                  }
                >
                  <span aria-hidden className="font-mono text-[#764523]">
                    {'ABCD'[i]}
                  </span>
                  {value}
                  {right && <Check aria-label="Resposta correta" className="ml-auto size-5" />}
                  {wrong && <X aria-label="Resposta incorreta" className="ml-auto size-5" />}
                </button>
              )
            })}
          </div>
          {picked && (
            <div className={panel + ' grid gap-3'} role="status">
              <strong className="flex items-center gap-2">
                <Lightbulb className="size-5" />
                {correct ? 'Ponto seu!' : 'Ponto de ' + name + '! A resposta é ' + question.answer + '.'}
              </strong>
              <p>{question.why}</p>
              <button autoFocus className={action} onClick={() => setRound(round + 1)}>
                {round === 2 ? 'Ver resultado' : 'Próxima rodada'} <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className={panel + ' grid gap-4'}>
          <h4 className="flex items-center gap-2 text-xl font-bold" role="status">
            <Crown className="fill-[#ffbc41]" />
            {score >= 2 ? 'Você venceu!' : 'Vitória de ' + name}
          </h4>
          <p className="text-sm font-semibold text-[#186562]">{reward}</p>
          <p>
            Você acertou {score} de 3.{' '}
            {score === 3 ? 'Treino perfeito! Experimente outro rival.' : 'Reveja as rodadas que escaparam.'}
          </p>
          {cards.map(
            (card, i) =>
              answers[i] !== card.answer && (
                <details key={i}>
                  <summary className="cursor-pointer font-bold">{card.prompt}</summary>
                  <pre className="my-2 overflow-auto text-sm">{card.code}</pre>
                  <p>
                    Resposta correta — {card.answer}. {card.why}
                  </p>
                </details>
              ),
          )}
          <button autoFocus className={action} onClick={onRestart}>
            <RotateCcw className="size-4" />
            {hasWorkshop(id) ? 'Repetir oficina e duelo' : 'Revanche'}
          </button>
        </section>
      )}
      <button className="justify-self-start text-sm font-bold underline" onClick={onBack}>
        Todos os rivais
      </button>
    </>
  )
}
