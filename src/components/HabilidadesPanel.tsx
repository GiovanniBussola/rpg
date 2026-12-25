import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react'
import { PLAYERS_BUCKET, PLAYER_IMAGE_MAX_BYTES, supabase, uploadImage } from '../lib/supabase'
import { danosDe, juntarDados, limparDanos, type Dano } from '../lib/danos'
import { rollExpression } from '../lib/dice'
import { paraHabilidade, type ComPM } from '../lib/gastos'
import { chave } from '../lib/texto'
import { DanosEditor } from './DanosEditor'
import { KIND_LABEL, SQUARE_M, formatMeters, metersToSquares } from '../lib/areas'
import { EMPTY_INVOCACAO, MAX_AJUDANTES, TOKEN_SIZES, type Invocacao } from '../lib/ajudantes'
import {
  DESCRICAO_MAX,
  RESUMO_MAX,
  EMPTY_HABILIDADE,
  EMPTY_MELHORIA,
  MAX_REPETICOES,
  melhoriasDe,
  montarUso,
  paraGrimorio,
  poderDe,
  SPRITE_MODE_LABEL,
  EFEITO_EM_LABEL,
  areaTexto,
  custoTexto,
  escolherMelhoria,
  extrasTexto,
  validarHabilidade,
  type Habilidade,
  type HabilidadeDraft,
  type EfeitoEm,
  type HabilidadeUse,
  type Magia,
  type Melhoria,
  type PoderMagia,
  type SpriteMode,
} from '../lib/habilidades'
import { useTable } from '../hooks/useTable'
import type { AreaKind, Aura, Character, Token } from '../lib/types'
import { available } from '../lib/vitals'
import { SizeSelect } from './GmPanel'
import { MagiaLibrary } from './MagiaLibrary'
import { PoderLibrary } from './PoderLibrary'
import { Section } from './Section'
import { NumberInput as CampoNumero } from './VitalsPanel'

type Props = {
  isGm: boolean
  /** Jogador: só o próprio personagem. Mestre: todos (escolhe na lista). */
  characters: Character[]
  /** Gasta o PM e rola os dados na hora (habilidade que não passa pelo mapa). */
  onCast: (hab: HabilidadeUse) => void
  /** Leva a habilidade ao mapa: abre a ferramenta de área dela ou, sem área (kind nulo), pede o alvo. */
  onUse: (kind: AreaKind | null, size: number, hab: HabilidadeUse) => void
  /** O mapa atual é de batalha (dá para colocar área). */
  hasMap: boolean
  /** Personagens com token na cena atual (o projétil sai do token). */
  onSceneIds: string[]
  /** Tokens de ajudante na cena, de todos os personagens. */
  ajudantes: Token[]
  onDismiss: (ids: string[]) => void
  /** Auras que a pessoa pode remover, com o nome de quem está com elas. */
  auras: (Aura & { alvo: string })[]
  onRemoveAuras: (ids: string[]) => void
  onSelectToken: (id: string) => void
  /** Grava o poder de magia do personagem (bônus no dano e metade dos PM). */
  onPoder: (characterId: string, poder: PoderMagia) => void
}


const AREA_KINDS: AreaKind[] = ['esfera', 'cone', 'linha', 'quadrado']
const EFEITOS_EM: EfeitoEm[] = ['alvo', 'varios', 'voce']
const SPRITE_MODES: SpriteMode[] = ['quadrado', 'geral']

/** Aba Habilidades: o grimório (magias) e as outras habilidades. Cada jogador vê só as do próprio personagem; o mestre escolhe. */
export function HabilidadesPanel({ isGm, characters, onCast, onUse, hasMap, onSceneIds, ajudantes, onDismiss, auras, onRemoveAuras, onSelectToken, onPoder }: Props) {
  const [gmCharId, setGmCharId] = useState('')
  const character = (isGm ? characters.find((c) => c.id === gmCharId) ?? characters[0] : characters[0]) ?? null
  const charId = character?.id ?? ''
  const poder = character && poderDe(character)

  const table = useTable<Habilidade>('habilidades', {
    eq: ['character_id', charId],
    order: ['sort', true],
    enabled: Boolean(charId),
  })
  const todas = table.rows
  const magias = todas.filter((h) => h.circulo).sort((a, b) => a.circulo! - b.circulo! || a.sort - b.sort)
  const outras = todas.filter((h) => !h.circulo)
  // Sem escolha, abre no grimório, a não ser que o personagem só tenha outras habilidades.
  const [visao, setVisao] = useState<'grimorio' | 'outras' | null>(null)
  const noGrimorio = visao ? visao === 'grimorio' : magias.length > 0 || outras.length === 0
  const habilidades = noGrimorio ? magias : outras
  const [biblioteca, setBiblioteca] = useState<'magias' | 'poderes' | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Habilidade usada por último: o aviso de erro aparece nela, e não no fim da lista.
  const [erroEm, setErroEm] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<HabilidadeDraft | null>(null)
  // Habilidade com melhorias aberta para escolher antes de usar: id, quantas vezes cada melhoria e, se conjura, quantos ajudantes.
  const [choosing, setChoosing] = useState<Escolha | null>(null)
  const [busca, setBusca] = useState('')
  // Habilidade com a descrição inteira à mostra.
  const [aberto, setAberto] = useState<string | null>(null)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    const danos = danosSalvos(danosDe(editing.expression, editing.danos))
    const draft: HabilidadeDraft = {
      ...editing,
      name: editing.name.trim(),
      resumo: editing.resumo?.trim() || null,
      description: editing.description?.trim() || null,
      ...danos,
      melhorias: melhoriasDe(editing).map((m) => {
        const d = danosSalvos(danosDe(m.dados, m.danos))
        return { ...m, nome: m.nome.trim(), dados: d.expression ?? '', danos: d.danos ?? undefined }
      }),
    }
    if (!draft.area_kind) draft.area_size = null
    if (draft.invocacao) draft.invocacao = { ...draft.invocacao, nome: draft.invocacao.nome.trim() }
    const msg = validarHabilidade(draft)
    if (msg) return setError(msg)
    setBusy(true)
    setError(null)
    const id = draft.id
    const fields = {
      name: draft.name,
      resumo: draft.resumo,
      description: draft.description,
      expression: draft.expression,
      danos: draft.danos,
      mp_cost: draft.mp_cost,
      color: draft.color,
      area_kind: draft.area_kind,
      area_size: draft.area_size,
      sprite_url: draft.sprite_url,
      sprite_mode: draft.sprite_mode,
      sprite_frames: draft.sprite_frames,
      projectile_url: draft.projectile_url,
      efeito_em: draft.efeito_em,
      efeito_tamanho: draft.efeito_tamanho,
      aura: draft.aura,
      invocacao: draft.invocacao,
      melhorias: draft.melhorias,
    }
    const { error } = id
      ? await supabase.from('habilidades').update(fields).eq('id', id).eq('character_id', charId)
      : await supabase.from('habilidades').insert({ ...fields, character_id: charId, sort: proximoSort() })
    setBusy(false)
    if (error) return setError(`${error.message} (a migração 0027 foi aplicada?)`)
    setEditing(null)
    table.reload()
  }

  const proximoSort = () => (todas.length ? Math.max(...todas.map((h) => h.sort)) + 1 : 0)

  /** Copia uma magia da biblioteca para o grimório. Devolve a mensagem de erro ou nulo. */
  async function adicionarMagia(m: Magia): Promise<string | null> {
    const { data, error } = await supabase
      .from('habilidades')
      .insert({ ...paraGrimorio(m), character_id: charId, sort: proximoSort() })
      .select()
      .single()
    if (error) return error.message
    const nova = data as Habilidade
    table.setRows((rs) => (rs.some((x) => x.id === nova.id) ? rs : [...rs, nova]))
    setVisao('grimorio')
    return null
  }

  /** Copia habilidades dos livros para a lista Outras. Devolve a mensagem de erro ou nulo. */
  async function adicionarPoderes(l: ComPM[]): Promise<string | null> {
    const { data, error } = await supabase
      .from('habilidades')
      .insert(l.map((g, i) => ({ ...paraHabilidade(g), character_id: charId, sort: proximoSort() + i })))
      .select()
    if (error) return error.message
    const novas = data as Habilidade[]
    table.setRows((rs) => [...rs, ...novas.filter((n) => !rs.some((x) => x.id === n.id))])
    setVisao('outras')
    return null
  }

  async function remove(id: string) {
    const h = todas.find((x) => x.id === id)
    const pergunta = h?.circulo
      ? `Tirar "${h.name}" do grimório? O que foi mudado nela se perde. A magia continua na biblioteca.`
      : `Excluir a habilidade "${h?.name}"?`
    if (!h || !confirm(pergunta)) return
    setEditing(null)
    setError(null)
    setErroEm(null)
    table.setRows((rs) => rs.filter((x) => x.id !== h.id))
    const { error } = await supabase.from('habilidades').delete().eq('id', h.id).eq('character_id', charId)
    if (error) setError(error.message)
    table.reload()
  }

  /** Usa a habilidade com as melhorias escolhidas (qtd[i] = quantas vezes a melhoria i) e, se conjura, quantos ajudantes. */
  function use(h: Habilidade, qtd: number[] = [], ajudantes: number | null = null) {
    if (!character) return
    setError(null)
    setErroEm(h.id)
    const uso = montarUso(h, qtd, poder)
    const quem = isGm ? `${character.name} tem` : 'você tem'
    if (uso.custo > 0) {
      if (character.mp === null) return setError('Preencha o PM atual (no box PV e PM, à esquerda) antes de usar uma habilidade que gasta PM.')
      if (pmTotal(character) < uso.custo) return setError(`PM insuficiente: ${uso.nomes.length ? 'com as melhorias, ' : ''}a habilidade custa ${uso.custo} PM e ${quem} ${pmTexto(character)}.`)
    }
    if (uso.expression) {
      try {
        rollExpression(uso.expression, () => 1)
      } catch (e) {
        return setError(`Dados da habilidade: ${(e as Error).message}`)
      }
    }
    setChoosing(null)
    const { area, invocacao, em, aura } = uso
    // Sem área, a imagem da habilidade toca no alvo; uma melhoria pode tirar a área (truque), e aí não sobra imagem.
    const impacto = !h.area_kind && h.sprite_url ? { url: h.sprite_url, frames: h.sprite_frames, size: h.efeito_tamanho ?? 2 } : null
    const projetil = area || !h.area_kind ? h.projectile_url : null
    const hab: HabilidadeUse = {
      name: h.name,
      color: h.color ?? character.color,
      sprite: area?.sprite ?? null,
      projectileUrl: projetil,
      characterId: character.id,
      impacto,
      em,
      aura,
      invocacao: invocacao && { ...invocacao, quantidade: ajudantes ?? invocacao.quantidade },
      custo: uso.custo,
      expression: uso.expression,
      danos: uso.danos,
      rotulo: [h.name, ...uso.nomes].join(' · '),
    }
    // Sem nada para mostrar no mapa, acontece já; senão, os dados e o PM esperam o clique que coloca a habilidade.
    if (!hasMap || (!area && !impacto && !projetil && !invocacao && !aura)) onCast(hab)
    else onUse(area?.kind ?? null, area?.size ?? 1, hab)
  }

  if (!character) return null
  const hasToken = onSceneIds.includes(character.id)
  const meus = ajudantes.filter((t) => t.dono_id === character.id)
  const efeitos = [...new Set(auras.map((a) => a.nome))].map((nome) => [nome, auras.filter((a) => a.nome === nome)] as const)
  const termo = chave(busca.trim())
  const lista = termo ? habilidades.filter((h) => chave(`${h.name} ${h.resumo ?? ''}`).includes(termo)) : habilidades

  function editar(d: HabilidadeDraft) {
    setError(null)
    setErroEm(null)
    setChoosing(null)
    setEditing(d)
  }

  return (
    <Section id="habilidades" title="Habilidades" className="habilidades">
      {isGm && (
        <label className="field">
          <span>Personagem</span>
          <select
            value={charId}
            onChange={(e) => {
              setGmCharId(e.target.value)
              setChoosing(null)
              setEditing(null)
              setError(null)
              setBusca('')
              setAberto(null)
              setVisao(null)
            }}
          >
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      )}

      {meus.length > 0 && (
        <div className="hab-ajudantes">
          <div className="row">
            <strong className="grow">Ajudantes na cena ({meus.length})</strong>
            <button className="small danger" onClick={() => onDismiss(meus.map((t) => t.id))}>
              Dispensar todos
            </button>
          </div>
          <ul className="list">
            {meus.map((t) => (
              <li key={t.id} onClick={() => onSelectToken(t.id)}>
                <span className="dot" style={{ background: t.color }} />
                <span className="grow">{t.label}</span>
                <button
                  className="small danger"
                  title="Dispensar"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDismiss([t.id])
                  }}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <p className="muted small-text">{isGm ? `Você e quem joga com ${character.name} podem` : 'Você e o mestre podem'} arrastar esses tokens no mapa.</p>
        </div>
      )}

      {efeitos.length > 0 && (
        <div className="hab-ajudantes">
          <strong>Efeitos ativos na cena</strong>
          <ul className="list">
            {efeitos.map(([nome, lista]) => (
              <li key={nome}>
                <span className="dot" style={{ background: lista[0].color }} />
                <span className="grow hab-efeito">
                  {nome}
                  <span className="hab-efeito-alvos">
                    {lista.map((a) => (
                      <button key={a.id} className="small" title={`Remover ${nome} de ${a.alvo}`} onClick={() => onRemoveAuras([a.id])}>
                        {a.alvo} ✕
                      </button>
                    ))}
                  </span>
                </span>
                {lista.length > 1 && (
                  <button className="small danger" onClick={() => onRemoveAuras(lista.map((a) => a.id))}>
                    Encerrar
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="escolha hab-visao" role="group" aria-label="O que mostrar">
        {([true, false] as const).map((g) => (
          <button
            key={String(g)}
            type="button"
            className={noGrimorio === g ? 'active' : ''}
            aria-pressed={noGrimorio === g}
            onClick={() => {
              setVisao(g ? 'grimorio' : 'outras')
              setChoosing(null)
              setAberto(null)
              setBusca('')
            }}
          >
            {g ? `Grimório (${magias.length})` : `Outras (${outras.length})`}
          </button>
        ))}
      </div>
      <button type="button" className="primary hab-biblioteca" onClick={() => setBiblioteca(noGrimorio ? 'magias' : 'poderes')}>
        {noGrimorio ? 'Biblioteca de magias' : 'Habilidades dos livros que gastam PM'}
      </button>

      {poder && (
        <details className="poder-resumo">
          <summary>Poder de magia: {poderTexto(poder)}</summary>
          <PoderEditor key={charId} poder={poder} onChange={(p) => onPoder(charId, p)} />
        </details>
      )}

      {habilidades.length > 0 && (
        <label className="hab-busca">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input type="search" value={busca} placeholder={noGrimorio ? 'Buscar no grimório' : 'Buscar habilidade'} aria-label={noGrimorio ? 'Buscar no grimório' : 'Buscar habilidade'} onChange={(e) => setBusca(e.target.value)} />
        </label>
      )}
      {termo && lista.length === 0 && <p className="muted small-text">{noGrimorio ? 'Nenhuma magia encontrada no grimório.' : 'Nenhuma habilidade encontrada.'}</p>}
      {habilidades.length === 0 && !editing && !table.loading && (
        <p className="muted small-text">
          {noGrimorio ? 'Grimório vazio. Procure as magias na biblioteca e adicione.' : 'Nenhuma habilidade ainda.'}
        </p>
      )}
      <ul className="spell-list hab-list">
        {lista.map((h, i) => {
          const area = areaTexto(h)
          const { custo: pm, dadosTexto: dados } = montarUso(h, [], poder)
          const semPm = pm > 0 && (character.mp === null || pmTotal(character) < pm)
          const custo = [
            pm > 0 && `${pm} PM`,
            dados && <code key="e">{dados}</code>,
            h.area_kind && h.area_size && `${KIND_LABEL[h.area_kind]} ${formatMeters(h.area_size * SQUARE_M)}`,
          ].filter(Boolean)
          const mels = melhoriasDe(h)
          const aberta = choosing?.id === h.id
          const escolhe = mels.length > 0 || Boolean(h.invocacao)
          const inteira = aberto === h.id
          // Sem PM não dá para usar, a não ser que um truque (0 PM) resolva.
          const travada = semPm && !mels.some((m) => m.truque)
          const resumo = h.resumo || h.description
          return (
            <Fragment key={h.id}>
            {h.circulo && h.circulo !== lista[i - 1]?.circulo && <li className="hab-circulo">{h.circulo}º círculo</li>}
            <li style={{ borderLeftColor: h.color ?? character.color }}>
              {h.sprite_url && <SpriteThumb url={h.sprite_url} frames={h.sprite_frames} />}
              <div className="spell-info">
                <button type="button" className="hab-nome" aria-expanded={inteira} title="Ver os detalhes" onClick={() => setAberto(inteira ? null : h.id)}>
                  {h.name}
                </button>
                {custo.length > 0 && (
                  <span className="muted">
                    {custo.map((c, i) => (
                      <span key={i}>
                        {i > 0 && ' · '}
                        {c}
                      </span>
                    ))}
                  </span>
                )}
                {resumo && !aberta && !inteira && (
                  <span className="hab-resumo muted" title={h.resumo ?? undefined}>
                    {resumo}
                  </span>
                )}
              </div>
              <div className="hab-actions">
                <button
                  className={aberta || travada ? 'small' : 'small rolar'}
                  disabled={travada && !aberta}
                  onClick={() => (escolhe ? setChoosing(aberta ? null : { id: h.id, qtd: mels.map(() => 0), ajudantes: null }) : use(h))}
                  title={
                    travada
                      ? character.mp === null
                        ? 'Preencha o PM atual no box PV e PM, à esquerda do mapa'
                        : `Custa ${pm} PM e o PM atual é ${pmTexto(character)}`
                      : escolhe
                        ? 'Escolher as opções e usar'
                        : [dados && `Rola ${dados}`, pm > 0 && `gasta ${pm} PM`, area && 'depois de escolher a área no mapa']
                            .filter(Boolean)
                            .join(', ')
                  }
                >
                  {aberta ? 'Fechar' : travada ? faltaPm(pm, character.mp === null ? null : pmTotal(character)) : 'Usar'}
                </button>
                <button
                  className="small"
                  onClick={() => editar({ ...h, melhorias: mels, invocacao: h.invocacao ?? null })}
                >
                  Editar
                </button>
              </div>
              <div className="hab-texto" hidden={!aberta && !inteira}>
                {area && (
                  <span className="muted">
                    {area}
                    {h.projectile_url && ' · com projétil'}
                  </span>
                )}
                {(mels.length > 0 || h.invocacao) && !aberta && (
                  <span className="muted">
                    {[
                      mels.length > 0 && `${mels.length} ${mels.length === 1 ? 'melhoria' : 'melhorias'}`,
                      h.invocacao && `põe ${h.invocacao.quantidade} ${h.invocacao.quantidade === 1 ? 'token' : 'tokens'} de ${h.invocacao.nome}`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                )}
                {h.resumo && <span>{h.resumo}</span>}
                {h.description && (inteira || !h.resumo) && (
                  <span className={inteira ? 'hab-desc aberta' : 'hab-desc'}>{h.description}</span>
                )}
                {h.description && (
                  <button type="button" className="hab-ver" aria-expanded={inteira} onClick={() => setAberto(inteira ? null : h.id)}>
                    {inteira ? 'Esconder descrição' : 'Ver descrição completa'}
                  </button>
                )}
              </div>
              {aberta && choosing && (
                <MelhoriasChooser
                  habilidade={h}
                  escolha={choosing}
                  poder={poder}
                  pm={character.mp === null ? null : pmTotal(character)}
                  pmTexto={pmTexto(character)}
                  onChange={setChoosing}
                  onUse={() => use(h, choosing.qtd, choosing.ajudantes)}
                />
              )}
              {error && !editing && erroEm === h.id && (
                <p className="error hab-erro" role="alert">
                  {error}
                </p>
              )}
            </li>
            </Fragment>
          )
        })}
      </ul>
      {habilidades.some((h) => h.projectile_url) && hasMap && !hasToken && (
        <p className="muted small-text">
          {isGm ? `${character.name} não tem` : 'Seu personagem não tem'} token nesta cena: a área aparece direto, sem projétil.
        </p>
      )}

      {!noGrimorio && (
        <div className="row hab-foot">
          <button className="small" onClick={() => editar({ ...EMPTY_HABILIDADE })}>
            + Nova habilidade
          </button>
        </div>
      )}
      {biblioteca === 'magias' && (
        <MagiaLibrary
          personagem={character.name}
          grimorio={magias}
          onAdd={adicionarMagia}
          onRemove={(id) => void remove(id)}
          onClose={() => setBiblioteca(null)}
        />
      )}
      {biblioteca === 'poderes' && (
        <PoderLibrary personagem={character.name} sheet={character.sheet} jaTem={outras.map((h) => h.name)} onAdd={adicionarPoderes} onClose={() => setBiblioteca(null)} />
      )}
      {editing && (
        <HabilidadeForm
          draft={editing}
          magia={Boolean(todas.find((h) => h.id === editing.id)?.circulo)}
          busy={busy}
          error={error}
          onChange={setEditing}
          onSubmit={save}
          onCancel={() => {
            setEditing(null)
            setError(null)
          }}
          onError={setError}
          onDelete={remove}
        />
      )}
      {error && !editing && !lista.some((h) => h.id === erroEm) && <p className="error">{error}</p>}
    </Section>
  )
}

/** Poder de magia do personagem, acima da lista. Os números gravam ao sair do campo ou com Enter. */
function PoderEditor({ poder, onChange }: { poder: PoderMagia; onChange: (p: PoderMagia) => void }) {
  return (
    <div className="hab-ajudantes hab-poder">
      <strong>Poder de magia</strong>
      <label className="check">
        <input type="checkbox" checked={poder.meio_pm} onChange={(e) => onChange({ ...poder, meio_pm: e.target.checked })} />
        <span>Gasta metade dos PM</span>
      </label>
      <div className="row hab-form-row">
        <label className="field sit">
          <span>Bônus no dano</span>
          <CampoNumero emptyAs={0} value={poder.dano} min={-999} max={999} ariaLabel="Bônus no dano" onCommit={(v) => onChange({ ...poder, dano: v ?? 0 })} />
        </label>
        <label className="field sit">
          <span>Dados a mais</span>
          <CampoNumero emptyAs={0} value={poder.dados} min={0} max={20} ariaLabel="Dados a mais" onCommit={(v) => onChange({ ...poder, dados: v ?? 0 })} />
        </label>
      </div>
      <p className="muted small-text">Já somado nos números abaixo. O dano só muda em habilidades com tipo de dano.</p>
    </div>
  )
}

/** Habilidade aberta para usar: quantas vezes cada melhoria e quantos ajudantes (nulo = o normal da habilidade). */
type Escolha = { id: string; qtd: number[]; ajudantes: number | null }

/** PM que dá para gastar: atual + temporário. */
function pmTotal(c: Character): number {
  return available({ value: c.mp, temp: c.mp_temp ?? 0 }) ?? 0
}

/** Texto do botão Usar quando o PM não dá. `pm` nulo = o PM atual não foi preenchido. */
function faltaPm(custo: number, pm: number | null): string {
  if (pm === null) return 'Preencha o PM'
  const n = custo - pm
  return `${n === 1 ? 'Falta' : 'Faltam'} ${n} PM`
}

/** O poder de magia numa linha, ex.: "metade dos PM, +13 no dano, +1 dado". */
function poderTexto(p: PoderMagia): string {
  const partes = [
    p.meio_pm && 'metade dos PM',
    p.dano !== 0 && `${p.dano > 0 ? '+' : ''}${p.dano} no dano`,
    p.dados > 0 && `+${p.dados} ${p.dados === 1 ? 'dado' : 'dados'}`,
  ].filter(Boolean)
  return partes.join(', ') || 'sem bônus'
}

/** PM para mostrar nos avisos, ex.: "3 (+2 temporários)". */
function pmTexto(c: Character): string {
  if (c.mp === null) return '?'
  const t = c.mp_temp ?? 0
  return t > 0 ? `${c.mp} (+${t} temporário${t === 1 ? '' : 's'})` : String(c.mp)
}

/** Um quadro da imagem, como miniatura. Nas animadas, um do começo para o meio: o primeiro costuma ser vazio. */
export function SpriteThumb({ url, frames }: { url: string; frames: number }) {
  return (
    <span
      className="hab-thumb"
      style={{
        backgroundImage: `url("${url}")`,
        backgroundSize: `${Math.max(1, frames) * 100}% 100%`,
        backgroundPosition: frames > 1 ? `${(Math.floor(frames / 3) / (frames - 1)) * 100}% 0` : undefined,
      }}
      aria-hidden
    />
  )
}

type Envio = 'sprite' | 'projetil' | 'ajudante'

/** Criar ou editar uma habilidade, num modal no meio da tela. */
function HabilidadeForm({
  draft: d,
  magia,
  busy,
  error,
  onChange,
  onSubmit,
  onCancel,
  onError,
  onDelete,
}: {
  draft: HabilidadeDraft
  /** É uma magia do grimório: muda o título e o botão de tirar. */
  magia: boolean
  busy: boolean
  error: string | null
  onChange: (d: HabilidadeDraft) => void
  onSubmit: (e: FormEvent) => void
  onCancel: () => void
  onError: (msg: string | null) => void
  onDelete: (id: string) => void
}) {
  const [meters, setMeters] = useState(() => (d.area_size ? String(d.area_size * SQUARE_M).replace('.', ',') : '6'))
  const [pmText, setPmText] = useState(String(d.mp_cost))
  const [framesText, setFramesText] = useState(String(d.sprite_frames))
  const [uploading, setUploading] = useState<Envio | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [inicial] = useState(() => JSON.stringify(d))

  useEffect(() => {
    const el = dialogRef.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])

  function fechar() {
    if (JSON.stringify(d) !== inicial && !confirm('Fechar sem salvar as mudanças?')) return
    onCancel()
  }

  function setArea(kind: string) {
    if (!kind) return onChange({ ...d, area_kind: null, area_size: null })
    const m = Number(meters.replace(',', '.'))
    onChange({ ...d, area_kind: kind as AreaKind, area_size: metersToSquares(m > 0 ? m : 6) })
  }

  function setSize(text: string) {
    setMeters(text)
    const m = Number(text.replace(',', '.'))
    if (m > 0) onChange({ ...d, area_size: metersToSquares(m) })
  }

  async function upload(file: File | undefined, which: Envio) {
    if (!file) return
    if (!file.type.startsWith('image/')) return onError('Escolha uma imagem (PNG, JPG, WebP ou GIF).')
    if (file.size > PLAYER_IMAGE_MAX_BYTES) return onError('A imagem pode ter no máximo 5 MB.')
    onError(null)
    setUploading(which)
    try {
      const url = await uploadImage(file, 'habilidades', PLAYERS_BUCKET)
      if (which === 'sprite') onChange({ ...d, sprite_url: url })
      else if (which === 'projetil') onChange({ ...d, projectile_url: url })
      else onChange({ ...d, invocacao: { ...(d.invocacao ?? EMPTY_INVOCACAO), imagem: url } })
    } catch (e) {
      onError(`Não foi possível enviar: ${(e as Error).message ?? String(e)}`)
    } finally {
      setUploading(null)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="hab-modal"
      aria-labelledby="hab-modal-titulo"
      onCancel={(e) => {
        // Esc. Fechar a janela de escolher arquivo dispara o mesmo evento, vindo do campo: esse não conta.
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        fechar()
      }}
    >
      <form className="hab-form" onSubmit={onSubmit}>
        <header className="hab-modal-topo">
          <h2 id="hab-modal-titulo">{magia ? 'Editar magia do grimório' : d.id ? 'Editar habilidade' : 'Nova habilidade'}</h2>
          <button type="button" className="small" onClick={fechar} aria-label="Fechar">
            ✕
          </button>
        </header>
        <div className="hab-modal-corpo stack">
          <label className="field">
            <span>Nome</span>
            <input value={d.name} maxLength={60} onChange={(e) => onChange({ ...d, name: e.target.value })} placeholder="Bola de Fogo" autoFocus />
          </label>
          <label className="field">
            <span>Resumo (aparece na lista)</span>
            <input
              value={d.resumo ?? ''}
              maxLength={RESUMO_MAX}
              onChange={(e) => onChange({ ...d, resumo: e.target.value })}
              placeholder="Explosão de fogo que causa 6d6 em todos na área."
            />
          </label>
          <label className="field">
            <span>Descrição completa (opcional)</span>
            <textarea
              rows={6}
              maxLength={DESCRICAO_MAX}
              value={d.description ?? ''}
              onChange={(e) => onChange({ ...d, description: e.target.value })}
            />
          </label>
          <div className="row hab-form-row">
            <div className="field grow">
              <span>Dados e tipo de dano (opcional)</span>
              <DanosEditor
                danos={danosDe(d.expression, d.danos)}
                maxLength={80}
                placeholder="6d6"
                semTipo="Sem tipo"
                onChange={(danos) => onChange({ ...d, danos, expression: juntarDados(danos) || null })}
              />
            </div>
            <label className="field sit">
              <span>Custo em PM</span>
              <input
                inputMode="numeric"
                value={pmText}
                onChange={(e) => {
                  setPmText(e.target.value)
                  const n = e.target.value.trim() === '' ? 0 : Number(e.target.value)
                  onChange({ ...d, mp_cost: Number.isFinite(n) ? n : NaN })
                }}
              />
            </label>
          </div>
          <div className="row hab-form-row">
            <label className="field grow">
              <span>Área de efeito</span>
              <select value={d.area_kind ?? ''} onChange={(e) => setArea(e.target.value)}>
                <option value="">Nenhuma</option>
                {AREA_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {KIND_LABEL[k]}
                  </option>
                ))}
              </select>
            </label>
            {d.area_kind && (
              <label className="field sit">
                <span>{d.area_kind === 'esfera' ? 'Raio (m)' : d.area_kind === 'quadrado' ? 'Lado (m)' : 'Tamanho (m)'}</span>
                <input inputMode="decimal" value={meters} onChange={(e) => setSize(e.target.value)} />
              </label>
            )}
          </div>
          {d.area_kind && d.area_size && (
            <p className="muted small-text">
              {formatMeters(d.area_size * SQUARE_M)} = {d.area_size} {d.area_size === 1 ? 'quadrado' : 'quadrados'}. Ao usar, a ferramenta de
              área abre com esse tamanho e a área sai com a imagem e a cor abaixo.
            </p>
          )}
          {!d.area_kind && (
            <label className="check">
              <input type="checkbox" checked={d.aura} onChange={(e) => onChange({ ...d, aura: e.target.checked })} />
              <span>Deixa uma aura em quem é afetado (magia de cena ou sustentada), até alguém remover</span>
            </label>
          )}
          {!d.area_kind && (d.sprite_url || d.projectile_url || d.aura || d.invocacao) && (
            <label className="field">
              <span>Quem é afetado</span>
              <select value={d.efeito_em} onChange={(e) => onChange({ ...d, efeito_em: e.target.value as EfeitoEm })}>
                {EFEITOS_EM.map((k) => (
                  <option key={k} value={k}>
                    {EFEITO_EM_LABEL[k]}
                  </option>
                ))}
              </select>
            </label>
          )}
          {(d.area_kind || d.aura) && (
            <div className="row hab-form-row">
              <label className="field">
                <span>Cor</span>
                <input
                  type="color"
                  value={d.color ?? '#888888'}
                  onChange={(e) => onChange({ ...d, color: e.target.value })}
                  disabled={!d.color}
                />
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={!d.color}
                  onChange={(e) => onChange({ ...d, color: e.target.checked ? null : '#f07c1a' })}
                />
                <span>Cor do personagem</span>
              </label>
            </div>
          )}

          <fieldset className="hab-sprite">
            <legend>{d.area_kind ? 'Imagem da área' : 'Imagem no alvo (opcional)'}</legend>
            {d.sprite_url ? (
              <div className="row">
                <SpriteThumb url={d.sprite_url} frames={d.sprite_frames} />
                <button type="button" className="small" onClick={() => onChange({ ...d, sprite_url: null })}>
                  Remover
                </button>
              </div>
            ) : (
              <p className="muted small-text">{d.area_kind ? 'Sem imagem: a área aparece só colorida.' : 'Sem área, a imagem toca uma vez no alvo e some.'}</p>
            )}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={uploading !== null} onChange={(e) => {
              upload(e.target.files?.[0], 'sprite')
              e.target.value = ''
            }} />
            {uploading === 'sprite' && <p className="muted small-text">Enviando…</p>}
            {!d.area_kind && d.sprite_url && (
              <div className="row hab-form-row">
                <label className="field sit">
                  <span>Tamanho (quadrados)</span>
                  <input
                    type="number"
                    min={0.5}
                    max={40}
                    step={0.5}
                    value={Number.isNaN(d.efeito_tamanho) ? '' : d.efeito_tamanho}
                    onChange={(e) => onChange({ ...d, efeito_tamanho: e.target.valueAsNumber })}
                  />
                </label>
              </div>
            )}
            {d.area_kind && (
              <>
                <div className="row hab-modes">
                  {SPRITE_MODES.map((m) => (
                    <label key={m} className="check">
                      <input type="radio" name="sprite_mode" checked={d.sprite_mode === m} onChange={() => onChange({ ...d, sprite_mode: m })} />
                      <span>{SPRITE_MODE_LABEL[m]}</span>
                    </label>
                  ))}
                </div>
                <p className="muted small-text">
                  Por quadrado: a imagem se repete em cada casa (como o fogo da Bola de Fogo). Geral: uma imagem só cobre a área inteira (como
                  Consagrar). Num cone, a imagem geral aponta para a direita e gira para a direção escolhida.
                </p>
              </>
            )}
            <label className="field sit">
              <span>Quadros</span>
              <input
                inputMode="numeric"
                value={framesText}
                onChange={(e) => {
                  setFramesText(e.target.value)
                  const n = e.target.value.trim() === '' ? 1 : Number(e.target.value)
                  onChange({ ...d, sprite_frames: Number.isFinite(n) ? n : NaN })
                }}
              />
            </label>
            <p className="muted small-text">1 = imagem parada. Para animar, use uma faixa com os quadros lado a lado e diga quantos são.</p>
          </fieldset>

          <fieldset className="hab-sprite">
            <legend>Projétil (opcional)</legend>
            {d.projectile_url ? (
              <div className="row">
                <span className="hab-thumb" style={{ backgroundImage: `url("${d.projectile_url}")`, backgroundSize: '900% 100%' }} />
                <button type="button" className="small" onClick={() => onChange({ ...d, projectile_url: null })}>
                  Remover
                </button>
              </div>
            ) : (
              <p className="muted small-text">Sem projétil: {d.area_kind ? 'a área' : 'a imagem'} aparece na hora.</p>
            )}
            <input type="file" accept="image/png,image/webp,image/gif" disabled={uploading !== null} onChange={(e) => {
              upload(e.target.files?.[0], 'projetil')
              e.target.value = ''
            }} />
            {uploading === 'projetil' && <p className="muted small-text">Enviando…</p>}
            <p className="muted small-text">
              Voa do token do personagem até {d.area_kind ? 'a área' : 'o alvo'}. Faixa de 9 quadros quadrados no padrão da Bola de Fogo: ↖ ↑ ↗ ← (vazio) → ↙ ↓ ↘.
            </p>
          </fieldset>
          <InvocacaoEditor
            invocacao={d.invocacao}
            uploading={uploading}
            onUpload={(f) => upload(f, 'ajudante')}
            onChange={(invocacao) => onChange({ ...d, invocacao })}
          />
          <MelhoriasEditor melhorias={melhoriasDe(d)} onChange={(melhorias) => onChange({ ...d, melhorias })} />
        </div>
        <footer className="hab-modal-pe">
          {d.id && (
            <button type="button" className="danger hab-excluir" disabled={busy} onClick={() => d.id && onDelete(d.id)}>
              {magia ? 'Tirar do grimório' : 'Excluir'}
            </button>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="button" onClick={fechar}>
            Cancelar
          </button>
          <button className="primary" disabled={busy || uploading !== null}>
            {busy ? 'Salvando…' : 'Salvar'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}

/** Escolha das melhorias antes de usar: mostra o custo total e os dados que vão ser rolados. */
function MelhoriasChooser({
  habilidade: h,
  escolha,
  poder,
  pm,
  pmTexto,
  onChange,
  onUse,
}: {
  habilidade: Habilidade
  escolha: Escolha
  poder: PoderMagia | null
  pm: number | null
  pmTexto: string
  onChange: (e: Escolha) => void
  onUse: () => void
}) {
  const mels = melhoriasDe(h)
  const { qtd } = escolha
  const uso = montarUso(h, qtd, poder)
  // Mudar as melhorias volta à quantidade normal de ajudantes (elas podem mudar quantos são).
  const set = (i: number, n: number) => onChange({ ...escolha, qtd: escolherMelhoria(mels, qtd, i, n), ajudantes: null })
  const quantos = escolha.ajudantes ?? uso.invocacao?.quantidade ?? 0
  const setQuantos = (n: number) => onChange({ ...escolha, ajudantes: n })
  const falta = uso.custo > 0 && (pm === null || pm < uso.custo)
  return (
    <div className="hab-choose">
      {mels.map((m, i) => {
        const n = qtd[i] ?? 0
        const desc = `${custoTexto(m)}${m.dados ? `, +${m.dados}` : ''}`
        return m.repetivel ? (
          <div key={i} className="row hab-choose-row">
            <span className="grow">
              {m.nome} <span className="muted">({desc} cada)</span>
              {m.descricao && <span className="hab-mel-desc">{m.descricao}</span>}
            </span>
            <button type="button" className="small" disabled={n <= 0} onClick={() => set(i, n - 1)} aria-label="Menos">
              −
            </button>
            <strong className="hab-qtd">{n}</strong>
            <button type="button" className="small" disabled={n >= MAX_REPETICOES} onClick={() => set(i, n + 1)} aria-label="Mais">
              +
            </button>
          </div>
        ) : (
          <label key={i} className="check hab-choose-row">
            <input type="checkbox" checked={n > 0} onChange={(e) => set(i, e.target.checked ? 1 : 0)} />
            <span>
              {m.nome} <span className="muted">({desc})</span>
              {m.descricao && <span className="hab-mel-desc">{m.descricao}</span>}
            </span>
          </label>
        )
      })}
      {uso.invocacao && (
        <div className="row hab-choose-row">
          <span className="grow">
            Tokens de {uso.invocacao.nome} <span className="muted">({uso.invocacao.tamanho}×{uso.invocacao.tamanho})</span>
          </span>
          <button type="button" className="small" disabled={quantos <= 1} onClick={() => setQuantos(quantos - 1)} aria-label="Menos tokens">
            −
          </button>
          <strong className="hab-qtd">{quantos}</strong>
          <button type="button" className="small" disabled={quantos >= MAX_AJUDANTES} onClick={() => setQuantos(quantos + 1)} aria-label="Mais tokens">
            +
          </button>
        </div>
      )}
      <div className="hab-choose-fim">
        <span>
          Total: <strong>{uso.custo} PM</strong>
          {uso.custo !== uso.custoCheio && <span className="muted"> (metade de {uso.custoCheio})</span>}
          {uso.expression && (
            <>
              {' '}
              · <code>{uso.dadosTexto}</code>
            </>
          )}
          {falta && <span className="muted"> · PM atual: {pmTexto}</span>}
        </span>
        <button type="button" className="rolar hab-usar" disabled={falta} onClick={onUse}>
          {falta ? faltaPm(uso.custo, pm) : uso.custo > 0 ? `Usar por ${uso.custo} PM` : 'Usar'}
        </button>
      </div>
    </div>
  )
}

/** Ajudantes no formulário da habilidade: quantos tokens aparecem, com que nome, tamanho e imagem. */
function InvocacaoEditor({
  invocacao: inv,
  uploading,
  onUpload,
  onChange,
}: {
  invocacao: Invocacao | null
  uploading: Envio | null
  onUpload: (f: File | undefined) => void
  onChange: (i: Invocacao | null) => void
}) {
  return (
    <fieldset className="hab-sprite">
      <legend>Ajudantes (opcional)</legend>
      <label className="check">
        <input type="checkbox" checked={Boolean(inv)} onChange={(e) => onChange(e.target.checked ? { ...EMPTY_INVOCACAO } : null)} />
        <span>Põe tokens no mapa (quem usa e o mestre controlam)</span>
      </label>
      {inv && (
        <>
          <label className="field">
            <span>Nome</span>
            <input value={inv.nome} maxLength={40} placeholder="Esqueleto" onChange={(e) => onChange({ ...inv, nome: e.target.value })} />
          </label>
          <div className="row hab-form-row">
            <label className="field sit">
              <span>Quantos</span>
              <NumberInput value={inv.quantidade} onChange={(quantidade) => onChange({ ...inv, quantidade })} />
            </label>
            <label className="field grow">
              <span>Tamanho</span>
              <SizeSelect value={TOKEN_SIZES.includes(inv.tamanho) ? inv.tamanho : 1} onChange={(tamanho) => onChange({ ...inv, tamanho })} />
            </label>
          </div>
          <label className="check">
            <input type="checkbox" checked={inv.imagem === 'personagem'} onChange={(e) => onChange({ ...inv, imagem: e.target.checked ? 'personagem' : null })} />
            <span>Usar a imagem do personagem</span>
          </label>
          {inv.imagem !== 'personagem' && (
            <>
              {inv.imagem ? (
                <div className="row">
                  <SpriteThumb url={inv.imagem} frames={1} />
                  <button type="button" className="small" onClick={() => onChange({ ...inv, imagem: null })}>
                    Remover
                  </button>
                </div>
              ) : (
                <p className="muted small-text">Sem imagem: o token é um círculo com as iniciais.</p>
              )}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                disabled={uploading !== null}
                onChange={(e) => {
                  onUpload(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
              {uploading === 'ajudante' && <p className="muted small-text">Enviando…</p>}
            </>
          )}
        </>
      )}
    </fieldset>
  )
}

/** Dados prontos para gravar: tudo junto na expressão e, se algum tipo foi escolhido, separado por tipo. */
function danosSalvos(danos: Dano[]) {
  const limpos = limparDanos(danos)
  return { expression: juntarDados(limpos) || null, danos: limpos.some((d) => d.tipo) ? limpos : null }
}

/** Lista editável de melhorias no formulário da habilidade. */
function MelhoriasEditor({ melhorias, onChange }: { melhorias: Melhoria[]; onChange: (m: Melhoria[]) => void }) {
  const set = (i: number, patch: Partial<Melhoria>) => onChange(melhorias.map((m, j) => (j === i ? { ...m, ...patch } : m)))
  return (
    <fieldset className="hab-sprite">
      <legend>Melhorias (opcional)</legend>
      <p className="muted small-text">
        Escolhidas na hora de usar: custam PM a mais e somam dados. Ex.: Bola de Fogo, +2 PM: +2d6 de dano.
      </p>
      {melhorias.map((m, i) => (
        <div key={i} className="hab-mel">
          <div className="row hab-form-row">
            <label className="field grow">
              <span>Nome</span>
              <input value={m.nome} maxLength={60} placeholder="+2d6 de dano" onChange={(e) => set(i, { nome: e.target.value })} />
            </label>
            <button type="button" className="small danger" title="Tirar melhoria" onClick={() => onChange(melhorias.filter((_, j) => j !== i))}>
              ✕
            </button>
          </div>
          <div className="row hab-form-row">
            <label className="field sit">
              <span>+ PM</span>
              <NumberInput value={m.custo} onChange={(custo) => set(i, { custo })} />
            </label>
            <div className="field grow">
              <span>+ Dados (opcional)</span>
              <DanosEditor
                danos={danosDe(m.dados, m.danos)}
                maxLength={40}
                placeholder="2d6"
                semTipo="O da habilidade"
                onChange={(danos) => set(i, { danos, dados: juntarDados(danos) })}
              />
            </div>
          </div>
          <label className="check">
            <input type="checkbox" checked={m.repetivel} onChange={(e) => set(i, { repetivel: e.target.checked })} />
            <span>Pode escolher mais de uma vez</span>
          </label>
          <label className="check">
            <input type="checkbox" checked={Boolean(m.truque)} onChange={(e) => set(i, { truque: e.target.checked || undefined })} />
            <span>Truque (sai por 0 PM e não combina com outras)</span>
          </label>
          <label className="field">
            <span>O que faz (opcional)</span>
            <textarea rows={2} maxLength={400} value={m.descricao ?? ''} onChange={(e) => set(i, { descricao: e.target.value || undefined })} />
          </label>
          {extrasTexto(m) && <p className="muted small-text">Também muda: {extrasTexto(m)}.</p>}
        </div>
      ))}
      {melhorias.length < 20 && (
        <div className="row">
          <button type="button" className="small" onClick={() => onChange([...melhorias, { ...EMPTY_MELHORIA }])}>
            + Melhoria
          </button>
        </div>
      )}
    </fieldset>
  )
}

/** Campo de número inteiro que aceita ficar vazio enquanto se digita (vazio = 0). */
function NumberInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [text, setText] = useState(String(value))
  // Se o valor mudou por fora (ex.: outra melhoria foi tirada da lista), mostra o valor novo.
  const shown = Number.isNaN(value) || (text.trim() === '' ? 0 : Number(text)) === value ? text : String(value)
  return (
    <input
      inputMode="numeric"
      value={shown}
      onChange={(e) => {
        setText(e.target.value)
        const n = e.target.value.trim() === '' ? 0 : Number(e.target.value)
        onChange(Number.isFinite(n) ? n : NaN)
      }}
    />
  )
}
