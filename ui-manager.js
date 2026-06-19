class UIManager {
    constructor() {
        this.screens = {};
        this.initializeScreens();
        this.setupEventListeners();
    }

    initializeScreens() {
        document.querySelectorAll('.screen').forEach(screen => {
            const id = screen.id;
            this.screens[id] = screen;
        });
    }

    setupEventListeners() {
        document.getElementById('explore-btn').addEventListener('click', () => this.showInvestigation());
        document.getElementById('talk-btn').addEventListener('click', () => this.showDialogue());
        document.getElementById('inventory-btn').addEventListener('click', () => this.showNotebook());
        document.getElementById('map-btn').addEventListener('click', () => this.showMap());
        document.getElementById('close-map').addEventListener('click', () => this.closeScreen('map-screen'));
        document.getElementById('close-notebook').addEventListener('click', () => this.closeScreen('notebook-screen'));
        document.getElementById('close-investigation').addEventListener('click', () => this.closeScreen('investigation-screen'));
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });
        document.getElementById('hint-btn').addEventListener('click', () => this.showHint());
    }

    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}-tab`).classList.add('active');
    }

    switchScreen(screenId) {
        Object.values(this.screens).forEach(screen => screen.classList.remove('active'));
        if (this.screens[screenId]) {
            this.screens[screenId].classList.add('active');
        }
    }

    closeScreen(screenId) {
        this.screens[screenId].classList.remove('active');
        this.switchScreen('main-screen');
    }

    updateMainScreen() {
        const location = engine.getCurrentLocation();
        document.getElementById('location-name').textContent = location.name;
        document.getElementById('location-description').textContent = location.description;
        const exitsContainer = document.getElementById('exits-container');
        exitsContainer.innerHTML = '';
        location.connections.forEach(connKey => {
            const connLocation = GAME_DATA.locations[connKey];
            const btn = document.createElement('button');
            btn.className = 'exit-btn';
            btn.textContent = `→ ${connLocation.name}`;
            btn.addEventListener('click', () => {
                if (engine.moveToLocation(connKey)) {
                    this.updateMainScreen();
                } else {
                    alert('This location is locked. You need the office key to access it.');
                }
            });
            exitsContainer.appendChild(btn);
        });
        const location_npc = engine.getLocationNPC();
        document.getElementById('talk-btn').style.opacity = location_npc ? '1' : '0.5';
        document.getElementById('talk-btn').disabled = !location_npc;
    }

    showInvestigation() {
        const foundItems = engine.searchArea();
        if (foundItems.length === 0) {
            alert('You find nothing new here.');
            return;
        }
        const content = document.getElementById('investigation-content');
        content.innerHTML = '';
        foundItems.forEach(item => {
            const div = document.createElement('div');
            div.className = 'investigation-item found';
            div.innerHTML = `<div style="font-size: 24px; margin-bottom: 10px;">📋</div><strong>${item.name}</strong><p style="font-size: 12px; margin-top: 8px;">${item.description}</p>`;
            content.appendChild(div);
        });
        this.switchScreen('investigation-screen');
    }

    showDialogue() {
        const npc = engine.getLocationNPC();
        if (!npc) {
            alert('There is no one to talk to here.');
            return;
        }
        const container = document.getElementById('dialogue-text');
        const optionsContainer = document.getElementById('dialogue-options');
        document.getElementById('speaker-name').textContent = npc.name;
        document.getElementById('speaker-role').textContent = npc.role;
        container.textContent = npc.dialogue.initial;
        optionsContainer.innerHTML = '';
        Object.keys(npc.dialogue.follow_up).forEach(topic => {
            const btn = document.createElement('button');
            btn.className = 'dialogue-option';
            btn.textContent = `Ask about: ${topic.replace(/_/g, ' ')}`;
            btn.addEventListener('click', () => {
                const response = engine.recordStatement(npc.name, topic);
                container.textContent = response;
                const followUpBtn = document.createElement('button');
                followUpBtn.className = 'dialogue-option';
                followUpBtn.textContent = 'Back to questions';
                followUpBtn.addEventListener('click', () => this.showDialogue());
                optionsContainer.innerHTML = '';
                optionsContainer.appendChild(followUpBtn);
                if (engine.state.contradictions.length > 0) {
                    const contradiction = engine.state.contradictions[engine.state.contradictions.length - 1];
                    const alert_div = document.createElement('div');
                    alert_div.style.marginTop = '15px';
                    alert_div.style.padding = '10px';
                    alert_div.style.background = 'rgba(255, 215, 0, 0.2)';
                    alert_div.style.border = '1px solid #ffd700';
                    alert_div.style.borderRadius = '3px';
                    alert_div.innerHTML = `<strong>⚠️ Contradiction Detected!</strong><br>${npc.name} said "${contradiction.claim}" but you found evidence that "${contradiction.truth}"`;
                    container.parentElement.appendChild(alert_div);
                }
            });
            optionsContainer.appendChild(btn);
        });
        this.switchScreen('dialogue-screen');
    }

    showNotebook() {
        const cluesList = document.getElementById('clues-list');
        cluesList.innerHTML = '';
        engine.state.discoveredClues.forEach(clueKey => {
            const clue = GAME_DATA.clues[clueKey];
            const div = document.createElement('div');
            div.className = 'clue-entry';
            const relatedContradictions = engine.state.contradictions.filter(c => clue.connects_to.some(conn => c.topic === conn || c.npcName === conn));
            if (relatedContradictions.length > 0) {
                div.classList.add('contradiction');
            }
            div.innerHTML = `<strong>${clue.name}</strong><br><small>${clue.description}</small><br><small style="opacity: 0.7;">Type: ${clue.type} | Importance: ${clue.importance}</small>`;
            cluesList.appendChild(div);
        });
        if (engine.state.discoveredClues.length === 0) {
            cluesList.innerHTML = '<p style="opacity: 0.7;">No clues discovered yet. Search locations to find evidence.</p>';
        }
        const statementsList = document.getElementById('statements-list');
        statementsList.innerHTML = '';
        Object.keys(engine.state.npcStatements).forEach(npcName => {
            const npc = GAME_DATA.npcs[npcName];
            const div = document.createElement('div');
            div.className = 'statement-entry';
            const npcContradictions = engine.state.contradictions.filter(c => c.npcName === npcName);
            if (npcContradictions.length > 0) {
                div.classList.add('contradiction');
            }
            div.innerHTML = `<strong>${npc.name}</strong> - ${npc.role}<br><small>${npcContradictions.length > 0 ? '⚠️ Has contradictions' : 'Statements recorded'}</small>`;
            statementsList.appendChild(div);
        });
        if (Object.keys(engine.state.npcStatements).length === 0) {
            statementsList.innerHTML = '<p style="opacity: 0.7;">Talk to NPCs to record their statements.</p>';
        }
        const theoryContent = document.getElementById('theory-content');
        theoryContent.innerHTML = `<div style="margin-bottom: 20px;"><h4>Investigation Progress: ${engine.getGameProgress()}%</h4><div style="background: rgba(0,0,0,0.3); height: 20px; border-radius: 3px; overflow: hidden;"><div style="background: #e94560; height: 100%; width: ${engine.getGameProgress()}%; transition: width 0.3s;"></div></div></div><div class="solution-form"><div class="solution-question"><h4>Who caused the blackout?</h4><div class="solution-options"><label class="solution-option"><input type="radio" name="culprit" value="Mayor Eleanor"> Mayor Eleanor</label><label class="solution-option"><input type="radio" name="culprit" value="Marcus"> Marcus (Lighthouse Keeper)</label><label class="solution-option"><input type="radio" name="culprit" value="Thomas"> Thomas (Warehouse Manager)</label><label class="solution-option"><input type="radio" name="culprit" value="Multiple"> Multiple people conspired</label></div></div><div class="solution-question"><h4>What was the true cause of the blackout?</h4><div class="solution-options"><label class="solution-option"><input type="radio" name="cause" value="weather"> Storm damage to power lines</label><label class="solution-option"><input type="radio" name="cause" value="sabotage"> Deliberate sabotage using schematics</label><label class="solution-option"><input type="radio" name="cause" value="accident"> Accidental equipment failure</label><label class="solution-option"><input type="radio" name="cause" value="unknown"> Unknown cause</label></div></div><div class="solution-question"><h4>What was the motive?</h4><div class="solution-options"><label class="solution-option"><input type="radio" name="motive" value="theft"> Stealing artifacts/valuables</label><label class="solution-option"><input type="radio" name="motive" value="revenge"> Revenge for past wrongs</label><label class="solution-option"><input type="radio" name="motive" value="cover_up"> Covering up evidence of crimes and David's disappearance</label><label class="solution-option"><input type="radio" name="motive" value="extortion"> Extortion scheme</label></div></div><div class="solution-question"><h4>How was it done?</h4><div class="solution-options"><label class="solution-option"><input type="radio" name="method" value="simple"> Simple equipment sabotage</label><label class="solution-option"><input type="radio" name="method" value="complex"> Coordinated plan using schematics, tunnel and multiple people</label><label class="solution-option"><input type="radio" name="method" value="hired"> Hired someone else to do it</label><label class="solution-option"><input type="radio" name="method" value="natural"> It was natural causes</label></div></div><button class="submit-solution-btn" onclick="ui.submitSolution()">Submit Your Solution</button></div>`;
        this.switchScreen('notebook-screen');
    }

    submitSolution() {
        const culprit = document.querySelector('input[name="culprit"]:checked')?.value;
        const cause = document.querySelector('input[name="cause"]:checked')?.value;
        const motive = document.querySelector('input[name="motive"]:checked')?.value;
        const method = document.querySelector('input[name="method"]:checked')?.value;
        if (!culprit || !cause || !motive || !method) {
            alert('Please answer all questions before submitting.');
            return;
        }
        const result = engine.solveMystery({ culprit, blackout_cause: cause, motive, how_done: method });
        const solutionContent = document.getElementById('solution-content');
        solutionContent.innerHTML = `<div style="padding: 30px;"><h3 style="color: ${result.correct ? '#98fb98' : '#e94560'};">${result.correct ? '✓ CASE SOLVED!' : '✗ Incorrect Solution'}</h3><p style="margin: 20px 0; font-size: 18px;">${result.message}</p><p style="margin: 15px 0;"><strong>Score: ${result.score} / ${result.total} Correct</strong></p>${result.correct ? `<div class="success-message"><h4>🔍 The True Story:</h4><p><strong>The Conspiracy:</strong> Mayor Eleanor orchestrated the entire blackout to cover up her embezzlement from 5 years ago. When David discovered her crimes and threatened to expose her, she had him disappeared and stole his valuable artifact collection.</p><p><strong>The Plan:</strong> On the night of the blackout, Eleanor worked with Marcus (whom she had been paying off) to cut the power using the town's electrical schematics. This created chaos that allowed Thomas and Captain Davies to move David's artifacts from the warehouse through an underground tunnel to a waiting boat.</p><p><strong>The Cover-up:</strong> The missing lighthouse key, ledger, and sealed letter were all part of her plan to misdirect the investigation and hide evidence of her crimes.</p><p><strong>The Resolution:</strong> With your detective work, the conspiracy has been exposed. Eleanor faces justice, the artifacts are recovered, and the truth about David's disappearance is finally revealed.</p></div>` : `<div class="error-message"><p><strong>Clues to Review:</strong></p><ul style="margin-left: 20px; margin-top: 10px;"><li>The weather was not severe enough to cause equipment failure</li><li>Someone had detailed knowledge of the electrical schematics</li><li>The missing artifacts are connected to David's disappearance 5 years ago</li><li>The mayor made suspicious payments to multiple people</li><li>Check witness statements for contradictions about their locations</li></ul><button class="submit-solution-btn" onclick="ui.showNotebook()" style="margin-top: 20px;">Try Again</button></div>`}</div>`;
        this.switchScreen('solution-screen');
    }

    showMap() {
        const mapContent = document.getElementById('map-content');
        mapContent.innerHTML = '';
        Object.keys(GAME_DATA.locations).forEach(locKey => {
            const loc = GAME_DATA.locations[locKey];
            const btn = document.createElement('div');
            btn.className = 'map-location';
            if (engine.state.currentLocation === locKey) {
                btn.classList.add('current');
            }
            if (loc.locked && !engine.canAccessLocation(locKey)) {
                btn.classList.add('locked');
            }
            btn.innerHTML = `<strong>${loc.name}</strong><br>${loc.locked && !engine.canAccessLocation(locKey) ? '🔒 Locked' : ''}${engine.state.currentLocation === locKey ? '<br>📍 You are here' : ''}`;
            if (!loc.locked || engine.canAccessLocation(locKey)) {
                btn.addEventListener('click', () => {
                    engine.moveToLocation(locKey);
                    this.updateMainScreen();
                    this.closeScreen('map-screen');
                });
                btn.style.cursor = 'pointer';
            }
            mapContent.appendChild(btn);
        });
        this.switchScreen('map-screen');
    }

    showHint() {
        const hintText = document.getElementById('hint-text');
        const hint = engine.getHint();
        hintText.textContent = hint;
        hintText.classList.remove('hidden');
        setTimeout(() => {
            hintText.classList.add('hidden');
        }, 10000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.ui = new UIManager();
    window.ui.switchScreen('main-screen');
    window.ui.updateMainScreen();
});