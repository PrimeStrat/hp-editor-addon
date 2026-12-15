import { system, world } from "@minecraft/server"
import { HealthEditor } from "./HealthEditor.js"

system.beforeEvents.startup.subscribe(ev => { HealthEditor.registerCommands(ev) })

world.afterEvents.worldLoad.subscribe(() => { system.runInterval(HealthEditor.enforceAll, 20) })
