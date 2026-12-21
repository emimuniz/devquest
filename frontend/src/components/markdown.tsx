import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from 'cn'

const blockComponents: Components = {
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
}

const inlineComponents: Components = { ...blockComponents, p: ({ children }) => <>{children}</> }

const styles = [
  'leading-relaxed [&>*+*]:mt-3',
  '[&_h1]:text-lg [&_h2]:text-base [&_h3]:font-semibold [&_h1,&_h2]:font-semibold',
  '[&_ul]:list-disc [&_ol]:list-decimal [&_ul,&_ol]:space-y-1 [&_ul,&_ol]:pl-5',
  '[&_strong]:font-semibold [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2',
  '[&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground',
  '[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:text-[0.8rem] [&_pre]:leading-snug',
  '[&_code]:font-mono [&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:text-[0.9em]',
  '[&_table]:w-full [&_table]:text-sm [&_th]:border-b [&_th]:p-2 [&_th]:text-left [&_th]:font-semibold [&_td]:border-b [&_td]:p-2 [&_td]:align-top',
].join(' ')

/**
 * Markdown do conteúdo curado (tabelas e blocos de código via GFM). HTML embutido não é
 * interpretado: react-markdown o ignora por padrão.
 */
export function Markdown({ children, inline = false, className }: { children: string; inline?: boolean; className?: string }) {
  if (inline) {
    return (
      <span className={cn('[&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono', className)}>
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={inlineComponents}>
          {children}
        </ReactMarkdown>
      </span>
    )
  }
  return (
    <div className={cn(styles, className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={blockComponents}>
        {children}
      </ReactMarkdown>
    </div>
  )
}
