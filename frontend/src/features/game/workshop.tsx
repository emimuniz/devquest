import { useState } from 'react'
import { Apple, Check, GitCommitHorizontal, Lightbulb, Package, RotateCcw } from 'lucide-react'
import { lessons } from './workshop-lessons'

const button =
  'rounded-lg border-2 border-[#9c7049] bg-white px-3 py-2 font-semibold text-sm hover:bg-amber-100 aria-pressed:bg-[#ffdf86] disabled:opacity-60'
const screen = 'rounded-xl bg-[#183648] p-4 text-center font-mono text-sm text-[#a1ffdd]'

export function Workshop({ id, start }: { id: keyof typeof lessons; start: () => void }) {
  const [value, setValue] = useState(0)
  const [hint, setHint] = useState('')
  const lesson = lessons[id]
  const solved = value === lesson.target
  const alignments = ['flex-start', 'center', 'space-between', 'flex-end']
  const commands = ['git add mapa.txt', 'git commit -m "Ponte"', 'git push origin vila']
  const gitSteps = ['Pasta', 'Preparado', 'Histórico local', 'Servidor']
  return (
    <section className="grid min-w-0 gap-4">
      <h4 className="text-lg font-extrabold">{lesson.goal}</h4>
      <p className="text-sm leading-relaxed">{lesson.tip}</p>
      {id === 'css' && (
        <>
          <div className={screen}>
            <code>
              display: flex;
              <br />
              justify-content: {alignments[value]};
            </code>
            <div className="mt-4 flex rounded-lg bg-[#315669] p-2" style={{ justifyContent: alignments[value] }}>
              {['bg-pink-400', 'bg-amber-300', 'bg-teal-400'].map((color, i) => (
                <div
                  key={color}
                  className={
                    color +
                    ' grid size-10 place-items-center border-4 border-[#fff1cb] text-xl text-slate-900 shadow-md sm:size-16'
                  }
                >
                  {['♥', '★', '◆'][i]}
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {alignments.map((a, i) => (
              <button key={a} className={button} aria-pressed={value === i} onClick={() => setValue(i)}>
                {a}
              </button>
            ))}
          </div>
        </>
      )}
      {id === 'binary' && (
        <div className={screen}>
          <div className="mb-4 flex justify-center gap-2">
            {[8, 4, 2, 1].map((weight) => (
              <button
                key={weight}
                aria-label={'Peso ' + weight}
                aria-pressed={!!(value & weight)}
                className="grid flex-1 max-w-24 justify-items-center gap-2 rounded-xl border-2 border-slate-400 py-3 text-white aria-pressed:border-yellow-300 aria-pressed:bg-[#ffdc6b] aria-pressed:text-[#482637]"
                onClick={() => setValue(value ^ weight)}
              >
                {weight}
                <Lightbulb className="size-6" />
                {value & weight ? 1 : 0}
              </button>
            ))}
          </div>
          <output>
            {value.toString(2).padStart(4, '0')} → {value} / 13
          </output>
        </div>
      )}
      {id === 'python' && (
        <>
          <div className={screen}>
            <pre className="text-left">{`cesta = 0\nfor i in range(${value}):\n    cesta += 3`}</pre>
            <div className="my-3 grid grid-cols-5 gap-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={'grid justify-items-center rounded bg-white/10 py-2 ' + (i < value ? '' : 'opacity-25')}
                >
                  <Apple className="size-5 fill-red-400 text-rose-100" />
                  ×3
                </span>
              ))}
            </div>
            <output>{value * 3} / 12 maçãs</output>
          </div>
          <div className="flex flex-wrap gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} className={button} aria-pressed={value === n} onClick={() => setValue(n)}>
                range({n})
              </button>
            ))}
          </div>
        </>
      )}
      {id === 'git' && (
        <>
          <div className={screen}>
            <div className="mb-3 flex gap-1">
              {gitSteps.map((label, i) => (
                <div key={label} className={'flex-1 rounded py-3 ' + (i <= value ? 'bg-teal-700' : 'bg-white/10')}>
                  {i === value ? (
                    <Package className="mx-auto text-amber-300" />
                  ) : (
                    <GitCommitHorizontal className="mx-auto" />
                  )}
                </div>
              ))}
            </div>
            <output>mapa.txt → {gitSteps[value]}</output>
          </div>
          <div className="flex flex-wrap gap-2">
            {[2, 0, 1].map((i) => (
              <button
                key={i}
                className={button}
                disabled={i < value}
                onClick={() => {
                  if (i === value) {
                    setValue(value + 1)
                    setHint('')
                  } else
                    setHint(
                      value === 0
                        ? 'Antes de registrar, selecione o arquivo com add.'
                        : 'A mudança está preparada. Falta criar o commit local.',
                    )
                }}
              >
                {commands[i]}
              </button>
            ))}
          </div>
        </>
      )}
      <div aria-live="polite">
        {solved ? (
          <p className="rounded-lg bg-[#d2efd6] p-3 text-sm text-[#174e45]">
            <Check className="mr-1 inline size-4" />
            {lesson.result}
          </p>
        ) : (
          hint
        )}
      </div>
      <details className="rounded-lg border border-[#ccab73] bg-[#fff9ea] p-3 text-sm leading-relaxed">
        <summary className="cursor-pointer font-bold">Dica para o duelo</summary>
        <p className="mt-2">{lesson.note}</p>
      </details>
      <div className="flex flex-wrap justify-between gap-2">
        <button
          className="text-sm font-bold"
          onClick={() => {
            setValue(0)
            setHint('')
          }}
        >
          <RotateCcw className="mr-1 inline size-4" />
          Reiniciar
        </button>
        <button className="rounded-lg bg-[#186562] px-4 py-2 font-bold text-white" onClick={start}>
          {solved ? 'Começar duelo' : 'Ir direto ao duelo'}
        </button>
      </div>
    </section>
  )
}
