# Nook

A small offline PWA of mini-apps behind one launcher. Split tracks who owes whom after a hangout; Hub shows the personal-hub notes; Pump filters Pump It Up charts.

## The shell

**Nook**:
The whole PWA: the launcher plus every mini-app.
_Avoid_: bill-splitter (that's the repo's name), the app

**Mini-app**:
One tool inside Nook with its own folder, routes and store, listed in the launcher.
_Avoid_: module, feature, sub-app

**Launcher**:
Nook's home screen: the icon grid of mini-apps, rendered from the registry.
_Avoid_: home, dashboard

**Palette**:
A named set of color tokens (Default, Coffee, or Custom), shown in light or dark mode.
_Avoid_: theme (in the UI), skin

**Backup**:
One JSON file holding every mini-app's data and the appearance settings, for moving between devices.
_Avoid_: export (the action is Export; the file is a Backup)

## Split

**Nomnom**:
One hangout whose bills are split. In code it is still a `Night`.
_Avoid_: night (in the UI), event, session

**Item**:
One thing paid for in a Nomnom, with its cost, its payer and the people sharing it.
_Avoid_: expense, line, bill line

**Payer**:
The person who paid for an Item.
_Avoid_: buyer, owner

**Share**:
One person's part of an Item's cost; equal by default and editable.
_Avoid_: portion, split

**Debt line**:
One "B owes A" amount inside a Nomnom, with its own Paid tick.
_Avoid_: debt row, IOU

**Payment**:
Money recorded as paid against a Debt line when it's ticked.
_Avoid_: settlement, repayment

**Balance**:
What one person owes another across all active Nomnoms, after Payments and with opposite debts netted.
_Avoid_: total, net debt

**Archive**:
Where a Nomnom goes once it's marked done; still viewable and restorable.
_Avoid_: history, deleted

**Common names**:
Names offered first when adding people; a name seen in 3 or more Nomnoms joins automatically.
_Avoid_: favourites, contacts

**Me**:
The person Copy for Excel treats as "you", remembered on this device only.
_Avoid_: user, owner

**Bill photo**:
A photo of a bill attached to a Nomnom, its lines tagged to people; kept on the device, not in Backups.
_Avoid_: receipt, attachment

## Hub

**NOW note**:
A project's resume note in personal-hub's `now/` folder.
_Avoid_: status file, notes

**For you lines**:
The three short lines (Next, Then, Blocked) at the top of a NOW note that Hub shows first.
_Avoid_: summary, TL;DR

**Idea**:
An entry in personal-hub's ideas list, added from Hub and moved through stages.
_Avoid_: task, ticket

## Pump

**Chart**:
One song's step pattern at one mode and level.
_Avoid_: song (a song has many charts), track

**Level**:
A chart's difficulty number.
_Avoid_: difficulty, rating

**Skill**:
A step pattern a chart is tagged with: half, run, twist, bracket, drill or gimmick.
_Avoid_: technique, tag

**Skill title**:
One of the nine in-game title tracks, with the charts that earn it and the user's ticks.
_Avoid_: achievement, badge

**NEW mark**:
The gold border and NEW tag on songs added in the latest data update.
_Avoid_: new badge, highlight
