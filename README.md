# health-editor-addon

A Minecraft Bedrock add-on that locks the max health of a player, from 1 to 100 hearts.

- Author: PrimeStrat
- Minecraft version: 1.26.70 or newer

## Commands

Only operators can use these commands.

- `/hp:set <players> <hearts>` locks the max health. Example: `/hp:set @p 20`
- `/hp:reset <players>` removes the lock and sets the max health back to 10 hearts.

## How the lock works

- The lock is checked every second. It is saved, so it stays after death, after leaving, and after a restart.
- If the Health Boost effect changes the max health of a locked player, the effect is removed.

## Limits

This add-on changes `player.json`. It can conflict with other add-ons that also change that file.
