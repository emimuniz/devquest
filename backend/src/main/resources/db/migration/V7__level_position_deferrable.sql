-- Reordenar níveis (inserir um nível no meio) troca posições dentro da mesma importação; a
-- unicidade passa a ser conferida só no fim da transação.
alter table level drop constraint level_position_key;
alter table level add constraint level_position_key unique (position) deferrable initially deferred;
