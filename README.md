# health-editor-addon

A Minecraft Bedrock add-on that locks the max health of a player, from half a heart to 100 hearts.

- Author: PrimeStrat
- Minecraft version: 1.26.70 or newer

## Commands

Only operators can use these commands.

- `/hp:set <players> <health>` locks the max health, from 1 to 200 HP. 1 HP is half a heart, so `/hp:set @p 1` gives half a heart and `/hp:set @p 20` gives 10 hearts.
- `/hp:reset <players>` removes the lock and sets the max health back to 20 HP (10 hearts).

## How the lock works

- The lock is checked every second. It is saved, so it stays after death, after leaving, and after a restart.
- If the Health Boost effect changes the max health of a locked player, the effect is removed.

## Limits

This add-on changes `player.json`. It can conflict with other add-ons that also change that file.
