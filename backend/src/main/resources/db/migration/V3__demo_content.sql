-- Dados de demonstração. O conteúdo completo das missões (etapas, desafios e fontes)
-- chega na entrega 2.1 por meio do importador de YAML em content/.
insert into learning_track (slug, title, description, position) values
    ('fundamentos', 'Fundamentos de programação', 'Tipos, memória, controle de fluxo, funções e como o código vira execução.', 1),
    ('algoritmos', 'Algoritmos e estruturas de dados', 'Complexidade, estruturas clássicas e como escolher a certa para cada problema.', 2),
    ('backend-apis', 'Backend e APIs', 'HTTP, design de APIs, autenticação, idempotência e contratos.', 3),
    ('bancos-de-dados', 'Bancos de dados', 'Índices, planos de execução, transações e modelagem em bancos relacionais.', 4),
    ('sistemas-distribuidos', 'Sistemas distribuídos', 'Falhas parciais, consistência, replicação e consenso.', 5),
    ('mensageria', 'Mensageria e processamento assíncrono', 'Filas, tópicos, garantias de entrega e processamento idempotente.', 6),
    ('system-design', 'System Design', 'Como decompor requisitos em componentes, estimar carga e justificar escolhas.', 7),
    ('arquitetura', 'Arquitetura de software', 'Modularidade, acoplamento, fronteiras e decisões arquiteturais.', 8),
    ('testes-qualidade', 'Testes e qualidade', 'Estratégias de teste, design testável e prevenção de regressões.', 9),
    ('devops-observabilidade', 'DevOps e observabilidade', 'Entrega contínua, logs, métricas, traces e resposta a incidentes.', 10),
    ('cloud-infra', 'Cloud e infraestrutura', 'Redes, contêineres, orquestração e custos na nuvem.', 11),
    ('engenharia-com-ia', 'Engenharia de software com IA', 'Como usar e construir sistemas com LLMs de forma confiável.', 12),
    ('comunicacao-senioridade', 'Comunicação técnica e senioridade', 'Documentos de design, revisão de código e influência técnica.', 13);

insert into learning_concept (track_id, slug, title, summary, position)
select t.id, c.slug, c.title, c.summary, c.position
from learning_track t
join (values
    ('indices-btree', 'Índices B-tree', 'Como um índice B-tree organiza dados e por que ele acelera buscas por igualdade e intervalo.', 1),
    ('planos-de-execucao', 'Planos de execução', 'Como ler EXPLAIN ANALYZE e identificar o que o otimizador decidiu e por quê.', 2),
    ('transacoes-isolamento', 'Transações e isolamento', 'O que cada nível de isolamento garante e quais anomalias ainda podem acontecer.', 3)
) as c (slug, title, summary, position) on true
where t.slug = 'bancos-de-dados';

insert into concept_prerequisite (concept_id, prerequisite_id, strength)
select c.id, p.id, 'RECOMMENDED'
from learning_concept c, learning_concept p
where c.slug = 'planos-de-execucao' and p.slug = 'indices-btree';

insert into mission (concept_id, slug, title, objective, estimated_minutes, difficulty, position, status)
select c.id, m.slug, m.title, m.objective, m.minutes, m.difficulty, 1, 'PUBLISHED'
from learning_concept c
join (values
    ('indices-btree', 'consulta-de-4-segundos', 'A consulta que levava 4 segundos',
     'Explicar por que um índice B-tree acelera buscas por igualdade e intervalo, e reconhecer quando ele não ajuda.', 20, 'EASY'),
    ('planos-de-execucao', 'lendo-o-plano', 'Lendo o plano de execução',
     'Interpretar a saída do EXPLAIN ANALYZE para identificar Seq Scan, Index Scan e estimativas de linhas erradas.', 20, 'MEDIUM'),
    ('transacoes-isolamento', 'dois-saques-ao-mesmo-tempo', 'Dois saques ao mesmo tempo',
     'Prever quais anomalias de concorrência podem ocorrer em cada nível de isolamento do PostgreSQL.', 25, 'MEDIUM')
) as m (concept_slug, slug, title, objective, minutes, difficulty) on m.concept_slug = c.slug;
