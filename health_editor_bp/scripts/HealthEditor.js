import { CommandPermissionLevel, CustomCommandOrigin, CustomCommandParamType, CustomCommandStatus, Player, StartupEvent, system, world } from "@minecraft/server"

const MIN_HEALTH = 1
const MAX_HEALTH = 200
const DEFAULT_HEALTH = 20
const HEALTH_PROPERTY = "hp:health"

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
                description: "Lock the max health of players, from 1 to 200 HP (1 HP is half a heart)",
                permissionLevel: CommandPermissionLevel.GameDirectors,
                cheatsRequired: false,
                mandatoryParameters: [players, { name: "health", type: CustomCommandParamType.Integer }]
            },
            HealthEditor.onSetCommand
        )

        ev.customCommandRegistry.registerCommand(
            {
                name: "hp:reset",
                description: "Unlock the max health of players and return it to 20 HP",
                permissionLevel: CommandPermissionLevel.GameDirectors,
                cheatsRequired: false,
                mandatoryParameters: [players]
            },
            HealthEditor.onResetCommand
        )
    }

    /**
     * Locks the selected players to a max health in HP.
     * @param {CustomCommandOrigin} origin
     * @param {Player[]} players
     * @param {number} health
     * @returns {{status: CustomCommandStatus, message: string}}
     */
    static onSetCommand(origin, players, health) {
        if (health < MIN_HEALTH || health > MAX_HEALTH) {
            return { status: CustomCommandStatus.Failure, message: `Health must be from ${MIN_HEALTH} to ${MAX_HEALTH}.` }
        }

        system.run(() => {
            for (const player of players) {
                if (!player.isValid) continue
                player.setDynamicProperty(HEALTH_PROPERTY, health)
                HealthEditor.enforce(player)
            }
        })
        return { status: CustomCommandStatus.Success, message: `Max health locked to ${health} HP for ${players.length} player(s).` }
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
                player.setDynamicProperty(HEALTH_PROPERTY, undefined)
                player.triggerEvent(`hp:set_${DEFAULT_HEALTH}`)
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
        const health = player.getDynamicProperty(HEALTH_PROPERTY)
        if (health === undefined || player.getComponent("minecraft:health")?.effectiveMax === health) return
        player.removeEffect("health_boost")
        player.triggerEvent(`hp:set_${health}`)
    }

    /**
     * Enforces the locked max health of every online player.
     * @returns {void}
     */
    static enforceAll() {
        for (const player of world.getAllPlayers()) HealthEditor.enforce(player)
    }
}
