/**
 * Niveau 02 — Survie infinie (Infinite Survival), édition Lite.
 * Assemblage avec le Paradisia Framework : base classique, un terminal, arène circulaire, 4 points d'apparition,
 * 12 préfabriqués de créatures officielles (6 types × normal/boss), tableau des scores.
 */
import { join } from 'node:path'
import { buildDecor, ringDecor, setupWelcome } from '../../framework/arenas/arena.ts'
import type { BuildContext, LevelModule } from '../../framework/build/pipeline.ts'
import { BASE_FILE, PREFAB } from '../../framework/core/base.ts'
import { Gil } from '../../framework/core/gil.ts'
import { ensureGraphSlot, renameGraph } from '../../framework/core/graphslots.ts'
import type { DecorItem } from '../../framework/core/types.ts'
import { buildEnemies } from '../../framework/enemies/enemies.ts'
import { declarePlayerVars, setupLevelEntity } from '../../framework/players/players.ts'
import { removeCharacterRestriction } from '../../framework/players/settings.ts'
import {
  ARENA_CENTER,
  BOARD,
  BOSS_VARIANT,
  FIRST_PREFAB,
  GRAPH,
  LEVEL_VARS,
  PLAYER_VARS,
  POOL,
  RESIST,
  TERMINAL_MARKER,
  TERMINAL_TABS,
  WORLD_NAME
} from './config.ts'
import { renderGuide } from './guide.ts'

export function decorPlan(): DecorItem[] {
  return [
    // couronne de torches et piliers autour de l'arène (rayon 20 autour du centre de combat)
    ...ringDecor(ARENA_CENTER, 20, 14, [
      { prefab: PREFAB.pillar, scale: [1.5, 2.5, 1.5], name: 'Pilier' },
      { prefab: PREFAB.torch, scale: [1.6, 1.6, 1.6], name: 'Torche' }
    ]),
    // quatre points d'apparition (repères)
    ...[-4.5, -1.5, 1.5, 4.5].map((x, i) => ({
      prefab: PREFAB.campfire,
      pos: [x, 0, 0] as [number, number, number],
      name: `Point d'apparition — Joueur ${i + 1}`,
      label: true
    }))
  ]
}

const level: LevelModule = {
  meta: {
    id: 'infinite-survival',
    number: 2,
    file: '02_Infinite_Survival.gil',
    version: '0.1.0',
    status: 'À tester dans l’éditeur',
    names: { fr: 'Survie infinie', en: 'Infinite Survival' },
    mode: 'classic',
    players: '1-4',
    graphs: { terminal: GRAPH.terminal, survie: GRAPH.main }
  },
  assemble(ctx: BuildContext) {
    const text = ctx.caps.customText
    const gil = Gil.load(join(ctx.vendorDir, BASE_FILE))
    gil.levelName = `${WORLD_NAME} ${ctx.caps.edition}`
    removeCharacterRestriction(gil)
    renameGraph(gil, GRAPH.terminal, 'Survie — Terminal')
    ensureGraphSlot(gil, GRAPH.main, 'Survie — Principal')
    setupWelcome(gil, {
      vendorDir: ctx.vendorDir,
      name: 'Terminal — Survie',
      marker: TERMINAL_MARKER,
      pos: [0, 0, -4],
      tabs: TERMINAL_TABS,
      graph: GRAPH.terminal,
      nameplate: text,
      nameplateId: 0x44000100
    })
    const decor = buildDecor(gil, { vendorDir: ctx.vendorDir, items: decorPlan(), firstGuid: 0x40400100, nameplates: text, firstNameplateId: 0x44000180 })
    const board = buildDecor(gil, {
      vendorDir: ctx.vendorDir,
      items: [{ prefab: PREFAB.stele, pos: BOARD.pos, yaw: 45, scale: [1.5, 1.5, 1.5], name: 'Tableau des scores', label: true, hp: BOARD.hp }],
      firstGuid: BOARD.entity,
      nameplates: text,
      firstNameplateId: 0x440001c0
    })
    declarePlayerVars(gil, PLAYER_VARS)
    setupLevelEntity(gil, LEVEL_VARS, GRAPH.main)
    const enemies = buildEnemies(gil, {
      vendorDir: ctx.vendorDir,
      sources: POOL,
      resistSets: [RESIST],
      bossVariant: BOSS_VARIANT,
      firstGuid: FIRST_PREFAB,
      graph: 0
    })
    return {
      gil,
      report: { edition: ctx.caps.edition, decor, board, enemies },
      expect: {
        name: gil.levelName,
        classic: true,
        graphs: level.meta.graphs,
        levelGraph: GRAPH.main,
        terminalGraph: GRAPH.terminal,
        terminals: 1,
        playerVars: PLAYER_VARS,
        levelVars: LEVEL_VARS,
        customText: text
      },
      docs: { 'GUIDE.md': renderGuide() }
    }
  }
}

export default level
