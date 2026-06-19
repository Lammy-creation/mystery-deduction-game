class GameEngine {
    constructor() {
        this.state = JSON.parse(JSON.stringify(gameState));
        this.currentNPC = null;
        this.dialogueIndex = 0;
    }

    getCurrentLocation() {
        return GAME_DATA.locations[this.state.currentLocation];
    }

    canAccessLocation(locationKey) {
        const location = GAME_DATA.locations[locationKey];
        if (!location) return false;
        if (location.locked) {
            const reqKey = location.unlock_requirement;
            return this.state.inventory.includes(reqKey);
        }
        return true;
    }

    moveToLocation(locationKey) {
        if (this.canAccessLocation(locationKey)) {
            this.state.currentLocation = locationKey;
            if (!this.state.locationVisits[locationKey]) {
                this.state.locationVisits[locationKey] = 0;
            }
            this.state.locationVisits[locationKey]++;
            return true;
        }
        return false;
    }

    searchArea() {
        const location = this.getCurrentLocation();
        const foundItems = [];
        location.items.forEach(itemKey => {
            if (!this.state.discoveredClues.includes(itemKey)) {
                this.state.discoveredClues.push(itemKey);
                this.state.inventory.push(itemKey);
                foundItems.push(GAME_DATA.clues[itemKey]);
                this.state.gameProgress = Math.min(100, this.state.gameProgress + 5);
            }
        });
        return foundItems;
    }

    getLocationNPC() {
        const location = this.getCurrentLocation();
        return location.npc ? GAME_DATA.npcs[location.npc] : null;
    }

    talkToNPC(npcName) {
        const npc = GAME_DATA.npcs[npcName];
        if (!npc) return null;
        if (!this.state.npcStatements[npcName]) {
            this.state.npcStatements[npcName] = { initial: true, followUps: [] };
        }
        return npc;
    }

    recordStatement(npcName, topic) {
        const npc = GAME_DATA.npcs[npcName];
        if (!npc) return null;
        const response = npc.dialogue.follow_up[topic];
        if (npc.lies[topic]) {
            const lie = npc.lies[topic];
            const contradiction = {
                npcName,
                topic,
                claim: response,
                truth: lie.truth || lie.contradiction,
                severity: "high"
            };
            this.state.contradictions.push(contradiction);
            this.state.gameProgress = Math.min(100, this.state.gameProgress + 3);
        }
        return response;
    }

    solveMystery(solution) {
        const { culprit, blackout_cause, motive, how_done } = solution;
        const correct = {
            culprit: culprit === "Mayor Eleanor",
            cause: blackout_cause.includes("sabotage") || blackout_cause.includes("Eleanor"),
            motive: motive.includes("David") || motive.includes("evidence"),
            method: how_done.includes("schematic") && how_done.includes("tunnel")
        };
        const score = Object.values(correct).filter(v => v).length;
        return {
            correct: score >= 3,
            score,
            total: 4,
            message: this.getSolutionMessage(score)
        };
    }

    getSolutionMessage(score) {
        switch(score) {
            case 4:
                return "Perfect! You've uncovered the entire conspiracy. Eleanor orchestrated the blackout to steal David's artifacts and cover up her embezzlement. The town is finally safe.";
            case 3:
                return "Excellent deduction! You've solved most of the mystery. A few details are still fuzzy, but the main culprit is identified.";
            case 2:
                return "You're on the right track, but something doesn't add up. Review your clues and try again.";
            case 1:
                return "You're missing key connections. Look for contradictions between witness statements and physical evidence.";
            default:
                return "That doesn't match the evidence. Try again and pay attention to the contradictions.";
        }
    }

    getHint() {
        if (this.state.hintsUsed >= this.state.maxHints) {
            return "No more hints available. You've got this!";
        }
        const hint = HINTS[this.state.hintsUsed];
        this.state.hintsUsed++;
        return hint;
    }

    getGameProgress() {
        const cluesFound = (this.state.discoveredClues.length / Object.keys(GAME_DATA.clues).length) * 40;
        const contradictionsFound = Math.min(this.state.contradictions.length * 10, 30);
        const locationsVisited = (Object.keys(this.state.locationVisits).length / Object.keys(GAME_DATA.locations).length) * 20;
        return Math.min(100, Math.round(cluesFound + contradictionsFound + locationsVisited));
    }
}

let engine = new GameEngine();