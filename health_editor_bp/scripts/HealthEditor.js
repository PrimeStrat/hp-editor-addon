import { CommandPermissionLevel, CustomCommandOrigin, CustomCommandParamType, CustomCommandStatus, Player, StartupEvent, system, world } from "@minecraft/server"

const MIN_HEARTS = 1
const MAX_HEARTS = 100
const DEFAULT_HEARTS = 10
const HEARTS_PROPERTY = "hp:hearts"

export class HealthEditor {
    /**
     * Registers the set and reset commands.
     * @param {StartupEvent} ev
     * @returns {void}
     */
    static registerCommands(ev) {
        const players = { name: "players", type: CustomCommandParamType.PlayerSelector }

        ev.customCommandRegistry.registerCommand(
            {
                name: "hp:set",
                description: "Lock the max health of players, from 1 to 100 hearts",
                permissionLevel: CommandPermissionLevel.GameDirectors,
                cheatsRequired: false,
                mandatoryParameters: [players, { name: "hearts", type: CustomCommandParamType.Integer }]
            },
            HealthEditor.onSetCommand
        )

        ev.customCommandRegistry.registerCommand(
            {
                name: "hp:reset",
                description: "Unlock the max health of players and return it to 10 hearts",
                permissionLevel: CommandPermissionLevel.GameDirectors,
                cheatsRequired: false,
                mandatoryParameters: [players]
            },
            HealthEditor.onResetCommand
        )
    }

    /**
     * Locks the selected players to a heart count.
     * @param {CustomCommandOrigin} origin
     * @param {Player[]} players
     * @param {number} hearts
     * @returns {{status: CustomCommandStatus, message: string}}
     */
    static onSetCommand(origin, players, hearts) {
        if (hearts < MIN_HEARTS || hearts > MAX_HEARTS) {
            return { status: CustomCommandStatus.Failure, message: `Hearts must be from ${MIN_HEARTS} to ${MAX_HEARTS}.` }
        }

        system.run(() => {
            for (const player of players) {
                if (!player.isValid) continue
                player.setDynamicProperty(HEARTS_PROPERTY, hearts)
                HealthEditor.enforce(player)
            }
        })
        return { status: CustomCommandStatus.Success, message: `Max health locked to ${hearts} hearts for ${players.length} player(s).` }
    }

    /**
     * Unlocks the selected players and returns them to the default max health.
     * @param {CustomCommandOrigin} origin
     * @param {Player[]} players
     * @returns {{status: CustomCommandStatus, message: string}}
     */
    static onResetCommand(origin, players) {
        system.run(() => {
            for (const player of players) {
                if (!player.isValid) continue
                player.setDynamicProperty(HEARTS_PROPERTY, undefined)
                player.triggerEvent(`hp:set_${DEFAULT_HEARTS}`)
            }
        })
        return { status: CustomCommandStatus.Success, message: `Max health reset for ${players.length} player(s).` }
    }

    /**
     * Restores the locked max health of a player if anything changed it.
     * @param {Player} player
     * @returns {void}
     */
    static enforce(player) {
        const hearts = player.getDynamicProperty(HEARTS_PROPERTY)
        if (hearts === undefined || player.getComponent("minecraft:health")?.effectiveMax === hearts * 2) return
        player.removeEffect("health_boost")
        player.triggerEvent(`hp:set_${hearts}`)
    }

    /**
     * Enforces the locked max health of every online player.
     * @returns {void}
     */
    static enforceAll() {
        for (const player of world.getAllPlayers()) HealthEditor.enforce(player)
    }
}
