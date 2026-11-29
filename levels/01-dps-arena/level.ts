/**
 * Niveau 01 — DPS Arena Ultimate (« Arène d'entraînement ultime »).
 * Assemblage du niveau avec les modules du Paradisia Framework, selon les capacités du niveau d'artisan.
 */
import { buildDecor, buildTerminals, ringDecor, setupWelcome } from '../../framework/arenas/arena.ts'
import type { BuildContext, LevelModule } from '../../framework/build/pipeline.ts'
import { BASE_FILE } from '../../framework/core/base.ts'
import { Gil } from '../../framework/core/gil.ts'
import { ensureGraphSlot, renameGraph } from '../../framework/core/graphslots.ts'
import type { DecorItem } from '../../framework/core/types.ts'
import { buildEnemies } from '../../framework/enemies/enemies.ts'
import { buildHud } from '../../framework/interfaces/hud.ts'
import { declarePlayerVars, mountCharacterGraph, setupLevelEntity } from '../../framework/players/players.ts'
import { removeCharacterRestriction } from '../../framework/players/settings.ts'
import { join } from 'node:path'
import {
  ARENA,
  BOSS_VARIANT,
  DECOR_PREFAB,
  ENEMIES,
  FIRST_DECOR_GUID,
  FIRST_ENEMY_PREFAB_GUID,
  FIRST_TERMINAL_GUID,
  GRAPH,
  HUD_INSTANCE_GUIDS,
  HUD_TEMPLATE_GUID,
  LEVEL_VARS,
  playerVarsFor,
  RESIST_SETS,
  SCOREBOARD,
  TERMINALS,
  WELCOME_MARKER,
  WORLD_NAME
} from './config.ts'
import { renderGuide } from './guide.ts'
import { HUD_BOXES } from './hud.ts'

const FIRST_NAMEPLATE_ID = 0x44000100

/** Couronne de piliers et torches + repères de zones (aucun obstacle dans la zone de combat). */
export function decorPlan(): DecorItem[] {
  return [
    ...ringDecor(ARENA.center, ARENA.radius, 16, [
      { prefab: DECOR_PREFAB.pillar, scale: [1.5, 2.5, 1.5], name: 'Pilier du sanctuaire' },
      { prefab: DECOR_PREFAB.torch, scale: [1.6, 1.6, 1.6], name: 'Torche du sanctuaire' }
    ]),
    { prefab: DECOR_PREFAB.stele, pos: [0, 0, -16.5], name: 'Stèle — Zone de configuration', label: true },
    { prefab: DECOR_PREFAB.stele, pos: [-15, 0, 8], yaw: 90, name: 'Stèle — Résultats', label: true },
    { prefab: DECOR_PREFAB.stele, pos: [15, 0, 8], yaw: -90, name: 'Stèle — Équipe', label: true },
    { prefab: DECOR_PREFAB.campfire, pos: [-3, 0, 2], name: "Point d'apparition — Joueur 1", label: true },
    { prefab: DECOR_PREFAB.campfire, pos: [3, 0, 2], name: "Point d'apparition — Joueur 2", label: true }
  ]
}

const level: LevelModule = {
  meta: {
    id: 'dps-arena',
    number: 1,
    file: '01_DPS_Arena_Ultimate.gil',
    version: '0.4.0',
    status: 'À tester dans l’éditeur',
    names: { fr: 'Arène d’entraînement ultime', en: 'DPS Arena Ultimate' },
    mode: 'classic',
    players: '1-4',
    graphs: {
      terminal: GRAPH.terminal,
      arena: GRAPH.arena,
      joueurs: GRAPH.players,
      affichage: GRAPH.display,
      enemy: GRAPH.enemy,
      character: GRAPH.character,
      hud: GRAPH.hud
    }
  },

  assemble(ctx: BuildContext) {
    const text = ctx.caps.customText
    const gil = Gil.load(join(ctx.vendorDir, BASE_FILE))
    if (!gil.isClassic) throw new Error('la sauvegarde de base n’est pas en mode classique')
    gil.levelName = `${WORLD_NAME} ${ctx.caps.edition}`
    removeCharacterRestriction(gil)
    renameGraph(gil, GRAPH.terminal, 'DPS — Terminaux')
    ensureGraphSlot(gil, GRAPH.arena, 'DPS — Arène')
    ensureGraphSlot(gil, GRAPH.enemy, 'DPS — Ennemi')
    ensureGraphSlot(gil, GRAPH.character, 'DPS — Personnage')
    ensureGraphSlot(gil, GRAPH.players, 'DPS — Joueurs')
    ensureGraphSlot(gil, GRAPH.display, 'DPS — Affichage')
    if (ctx.caps.customUi) ensureGraphSlot(gil, GRAPH.hud, 'DPS — HUD')
    setupWelcome(gil, {
      vendorDir: ctx.vendorDir,
      name: 'Accueil — DPS Arena',
      marker: WELCOME_MARKER,
      pos: [0, 0, -8.5],
      tabs: [
        { id: 91, text: 'Bienvenue ! Les terminaux règlent le combat, le chrono et les ennemis' },
        { id: 92, text: 'Afficher / masquer le HUD' }
      ],
      graph: GRAPH.terminal,
      nameplate: text,
      nameplateId: FIRST_NAMEPLATE_ID
    })
    const terminals = buildTerminals(gil, {
      vendorDir: ctx.vendorDir,
      terminals: TERMINALS,
      firstGuid: FIRST_TERMINAL_GUID,
      graph: GRAPH.terminal,
      nameplates: text,
      firstNameplateId: FIRST_NAMEPLATE_ID + 1
    })
    const decor = buildDecor(gil, {
      vendorDir: ctx.vendorDir,
      items: decorPlan(),
      firstGuid: FIRST_DECOR_GUID,
      nameplates: text,
      firstNameplateId: FIRST_NAMEPLATE_ID + 0x80
    })
    const playerVars = playerVarsFor(ctx.caps.customUi)
    const playerInstances = declarePlayerVars(gil, playerVars)
    // graphe HUD seulement si le texte personnalisé est affichable (édition Ultimate)
    const levelGraphs = [GRAPH.arena, GRAPH.players, GRAPH.display]
    setupLevelEntity(gil, LEVEL_VARS, ctx.caps.customUi ? [...levelGraphs, GRAPH.hud] : levelGraphs)
    mountCharacterGraph(gil, GRAPH.character)
    const enemies = buildEnemies(gil, {
      vendorDir: ctx.vendorDir,
      sources: ENEMIES,
      resistSets: RESIST_SETS,
      bossVariant: BOSS_VARIANT,
      firstGuid: FIRST_ENEMY_PREFAB_GUID,
      graph: GRAPH.enemy
    })
    // tableau des scores : stèle fixe à réserve de PV énorme (les chiffres de dégâts s'y affichent)
    const board = buildDecor(gil, {
      vendorDir: ctx.vendorDir,
      items: [{ prefab: DECOR_PREFAB.stele, pos: SCOREBOARD.pos, yaw: 90, scale: [1.5, 1.5, 1.5], name: 'Tableau des scores', label: true, hp: SCOREBOARD.hp }],
      firstGuid: SCOREBOARD.entity,
      nameplates: text,
      firstNameplateId: FIRST_NAMEPLATE_ID + 0xc0
    })
    // HUD texte : seulement si le texte personnalisé est affichable (niveau d'artisan ≥ 3)
    const hud = ctx.caps.customUi
      ? buildHud(gil, { vendorDir: ctx.vendorDir, boxes: HUD_BOXES, templateGuid: HUD_TEMPLATE_GUID, instanceGuids: HUD_INSTANCE_GUIDS })
      : []
    const { hud: _hud, ...liteGraphs } = level.meta.graphs
    const graphs = ctx.caps.customUi ? level.meta.graphs : liteGraphs
    return {
      gil,
      graphs,
      report: { edition: ctx.caps.edition, terminals, decor, board, enemies, hud, playerInstances },
      expect: {
        name: gil.levelName,
        classic: true,
        graphs,
        levelGraph: GRAPH.arena,
        terminalGraph: GRAPH.terminal,
        terminals: TERMINALS.length + 1,
        enemyGraph: GRAPH.enemy,
        enemyPrefabs: ENEMIES.length * RESIST_SETS.length * 2,
        characterGraph: GRAPH.character,
        playerVars,
        levelVars: LEVEL_VARS,
        hudGuids: HUD_INSTANCE_GUIDS,
        customText: text
      },
      docs: { 'GUIDE.md': renderGuide() }
    }
  }
}

export default level
