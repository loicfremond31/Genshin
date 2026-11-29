/** Niveau __NUMBER__ — __NAME_FR__ (__NAME_EN__). Créé depuis templates/level. */
import { join } from 'node:path'
import { buildDecor, ringDecor, setupWelcome } from '../../framework/arenas/arena.ts'
import type { BuildContext, LevelModule } from '../../framework/build/pipeline.ts'
import { BASE_FILE, PREFAB } from '../../framework/core/base.ts'
import { Gil } from '../../framework/core/gil.ts'
import { ensureGraphSlot, renameGraph } from '../../framework/core/graphslots.ts'
import { declarePlayerVars, setupLevelEntity } from '../../framework/players/players.ts'
import { removeCharacterRestriction } from '../../framework/players/settings.ts'
import { GRAPH, LEVEL_VARS, PLAYER_VARS, WELCOME_TABS, WORLD_NAME } from './config.ts'

const level: LevelModule = {
  meta: {
    id: '__ID__',
    number: __NUMBER__,
    file: '__FILE__',
    version: '0.1.0',
    status: 'Prototype',
    names: { fr: '__NAME_FR__', en: '__NAME_EN__' },
    mode: 'classic',
    players: '1-4',
    graphs: { terminal: GRAPH.terminal, main: GRAPH.main }
  },
  assemble(ctx: BuildContext) {
    const gil = Gil.load(join(ctx.vendorDir, BASE_FILE))
    gil.levelName = WORLD_NAME
    removeCharacterRestriction(gil)
    renameGraph(gil, GRAPH.terminal, `${WORLD_NAME} — Terminaux`)
    ensureGraphSlot(gil, GRAPH.main, `${WORLD_NAME} — Principal`)
    setupWelcome(gil, {
      vendorDir: ctx.vendorDir,
      name: `Accueil — ${WORLD_NAME}`,
      marker: { prefab: PREFAB.signpost, label: 'Panneau indicateur en bois' },
      pos: [0, 0, -6],
      tabs: WELCOME_TABS,
      graph: GRAPH.terminal,
      nameplate: ctx.caps.customText,
      nameplateId: 0x44000100
    })
    const spawns = [-4.5, -1.5, 1.5, 4.5].map((x, i) => ({
      prefab: PREFAB.campfire,
      pos: [x, 0, 2] as [number, number, number],
      name: `Point d'apparition — Joueur ${i + 1}`,
      label: true
    }))
    const decor = buildDecor(gil, {
      vendorDir: ctx.vendorDir,
      items: [...spawns, ...ringDecor([0, 0, 10], 22, 12, [{ prefab: PREFAB.pillar, scale: [1.5, 2.5, 1.5], name: 'Pilier' }])],
      firstGuid: 0x40400100,
      nameplates: ctx.caps.customText,
      firstNameplateId: 0x44000180
    })
    declarePlayerVars(gil, PLAYER_VARS)
    setupLevelEntity(gil, LEVEL_VARS, GRAPH.main)
    return {
      gil,
      report: { decor },
      expect: {
        name: WORLD_NAME,
        classic: true,
        graphs: level.meta.graphs,
        levelGraph: GRAPH.main,
        terminalGraph: GRAPH.terminal,
        terminals: 1,
        playerVars: PLAYER_VARS,
        levelVars: LEVEL_VARS,
        customText: ctx.caps.customText
      }
    }
  }
}

export default level
