// Game Data Structure
const GAME_DATA = {
    locations: {
        lighthouse: {
            name: "Lighthouse Keeper's Lodge",
            description: "The tall lighthouse looms overhead, its paint peeling after decades of salt spray. The keeper's small cottage is attached to the base. Papers are strewn across a desk, and a peculiar oil lamp sits on the windowsill.",
            connections: ["town_center", "harbor"],
            npc: "Marcus",
            items: ["lighthouse_key_note", "oil_can", "logbook"],
            locked: false,
            hints: ["The lighthouse keeper has access to the power supply... or does he?", "Why would someone take the lighthouse key if the power was already out?"]
        },
        town_center: {
            name: "Town Center Square",
            description: "A small plaza with a fountain in the center, now dry and cracked. The town hall is visible to the north. Several shopfronts line the square, dark and silent. A bulletin board holds community notices.",
            connections: ["lighthouse", "harbor", "town_hall", "curiosity_shop"],
            npc: null,
            items: ["storm_report", "torn_poster"],
            locked: false,
            hints: ["The center of town is always the center of secrets."]
        },
        town_hall: {
            name: "Town Hall",
            description: "A brick building with grand columns. Inside, the mayor's office is on the second floor. The main hall is dark, with portraits of past mayors lining the walls. One portrait has been knocked sideways.",
            connections: ["town_center", "basement"],
            npc: "Mayor Eleanor",
            items: ["mayor_ledger_page", "telegraph_message", "office_key"],
            locked: false,
            hints: ["The mayor's ledger is missing. But a page was found..."]
        },
        basement: {
            name: "Town Hall Basement",
            description: "Damp stone walls and a single flickering emergency light. Filing cabinets line the walls, and a strange electrical panel is mounted near the generator. Water drips from the ceiling.",
            connections: ["town_hall"],
            npc: null,
            items: ["electrical_schematic", "old_news_clipping"],
            locked: true,
            unlock_requirement: "office_key",
            hints: ["The power grid... someone knew exactly where to cut it."]
        },
        harbor: {
            name: "Harbor Docks",
            description: "Fishing boats creak gently at their moorings. The water is unusually calm tonight. A warehouse sits at the far end, its door slightly ajar. Rope and nets are piled on the dock.",
            connections: ["lighthouse", "town_center", "warehouse"],
            npc: "Captain Davies",
            items: ["shipping_manifest", "wet_footprints", "rope_section"],
            locked: false,
            hints: ["The captain knows about tides... and secrets of the sea."]
        },
        warehouse: {
            name: "Warehouse",
            description: "A cavernous building filled with crates. Moonlight streams through broken windows. A workbench is cluttered with tools. In the corner, you notice scuff marks on the floor leading toward a trap door.",
            connections: ["harbor"],
            npc: "Thomas",
            items: ["tool_marks", "trapdoor_key", "crate_manifest"],
            locked: false,
            hints: ["What was worth hiding in a warehouse?"]
        },
        curiosity_shop: {
            name: "Curiosity Shop",
            description: "A cluttered antique shop filled with oddities. Shelves are stacked high with old books, trinkets, and mysterious objects. A desk in the back is organized meticulously, unlike the rest of the shop.",
            connections: ["town_center"],
            npc: "Isabella",
            items: ["sealed_letter_trace", "book_on_local_history", "strange_symbol"],
            locked: false,
            hints: ["The letter wasn't really sealed... it was hidden somewhere else."]
        }
    },

    npcs: {
        Marcus: {
            name: "Marcus",
            role: "Lighthouse Keeper",
            age: 62,
            description: "An old man with weathered skin and tired eyes.",
            dialogue: {
                initial: "I was asleep when the blackout happened. The storm was terrible. I didn't notice anything unusual until morning.",
                follow_up: {
                    "where_key": "The key? I kept it on the mantelpiece as always. I never take it with me.",
                    "power_cut": "The power cut seems like equipment failure, not sabotage. These storms are harsh on old wiring.",
                    "that_night": "I heard nothing, saw nothing. Just the storm."
                }
            },
            lies: {
                "where_key": { truth: "He took the key with him to the harbor at 11:30 PM" },
                "power_cut": { contradiction: "The electrical panel shows deliberate cutting, not weather damage" }
            }
        },

        "Mayor Eleanor": {
            name: "Mayor Eleanor",
            role: "Town Mayor",
            age: 55,
            description: "An elegant woman with sharp eyes, always calculating.",
            dialogue: {
                initial: "This blackout is a disaster for our town. We'll need to investigate thoroughly. I'm sure it was an accident.",
                follow_up: {
                    "ledger": "My ledger contains sensitive financial information. Its loss is a minor inconvenience.",
                    "that_night": "I was in my office until 11:45 PM, reviewing documents.",
                    "letter": "What letter? I don't know of any sealed letter."
                }
            },
            lies: {
                "that_night": { truth: "She was meeting with Marcus at the harbor at 11:40 PM" },
                "letter": { truth: "She wrote it and hid it in the curiosity shop" }
            }
        },

        "Captain Davies": {
            name: "Captain Davies",
            role: "Harbor Master",
            age: 58,
            description: "A gruff man with a nautical accent, always busy.",
            dialogue: {
                initial: "The storm knocked out the power, plain and simple. These things happen at sea.",
                follow_up: {
                    "that_night": "I was checking the boats, making sure they were secure. Nothing unusual.",
                    "manifest": "The shipping manifest is routine. We receive supplies regularly.",
                    "marcus": "I saw Marcus around the docks, yes. We didn't speak."
                }
            },
            lies: {
                "that_night": { truth: "He was helping Marcus move crates from the warehouse" }
            }
        },

        "Thomas": {
            name: "Thomas",
            role: "Warehouse Manager",
            age: 42,
            description: "A nervous man, always fidgeting.",
            dialogue: {
                initial: "I wasn't even working when the blackout happened. I was home asleep.",
                follow_up: {
                    "that_night": "I didn't leave my house after 10 PM.",
                    "warehouse": "The warehouse is secure. I lock it every night.",
                    "crates": "Standard shipments. Nothing valuable."
                }
            },
            lies: {
                "that_night": { truth: "He was at the warehouse helping unload crates at 11:30 PM" },
                "warehouse": { truth: "He left the door unlocked for his associates" }
            }
        },

        "Isabella": {
            name: "Isabella",
            role: "Curiosity Shop Owner",
            age: 48,
            description: "An observant woman with an air of mystery about her.",
            dialogue: {
                initial: "I closed the shop at 10 PM. The storm was getting worse, so I went home early.",
                follow_up: {
                    "that_night": "I was definitely home. My cat can attest to that.",
                    "sealed_letter": "A letter? What letter? I don't know of any letter.",
                    "history": "Our town has many secrets, hidden in plain sight."
                }
            },
            lies: {
                "sealed_letter": { truth: "Eleanor left the letter with Isabella to hide it" }
            }
        }
    },

    clues: {
        "lighthouse_key_note": { name: "Lighthouse Key Note", description: "A hastily scribbled note: 'Key needed - 11:30. - M'", location: "lighthouse", type: "document", importance: "high", connects_to: ["Marcus", "power_cut"] },
        "oil_can": { name: "Empty Oil Can", description: "A metal oil can, recently emptied. Strong smell of lubricant.", location: "lighthouse", type: "physical", importance: "medium", connects_to: ["electrical_sabotage"] },
        "logbook": { name: "Lighthouse Logbook", description: "Pages are missing from 11:00 PM to midnight on the night of the blackout.", location: "lighthouse", type: "document", importance: "high", connects_to: ["cover_up", "Marcus"] },
        "storm_report": { name: "Storm Report", description: "Weather report showing the storm was minor, not severe enough to cause electrical failure.", location: "town_center", type: "document", importance: "high", connects_to: ["sabotage_theory"] },
        "torn_poster": { name: "Torn Poster", description: "A missing persons poster for someone named David, dated 5 years ago. Someone tore it in anger.", location: "town_center", type: "document", importance: "medium", connects_to: ["town_secrets"] },
        "mayor_ledger_page": { name: "Page from Mayor's Ledger", description: "Shows secret payments to Marcus and Thomas under 'special projects'. Amounts are substantial.", location: "town_hall", type: "document", importance: "critical", connects_to: ["conspiracy", "Mayor Eleanor"] },
        "telegraph_message": { name: "Telegraph Message", description: "Message sent by Mayor Eleanor: 'Package secure. Moving tonight. Tell the keeper 11:30. - E'", location: "town_hall", type: "document", importance: "critical", connects_to: ["plot", "Mayor Eleanor"] },
        "office_key": { name: "Office Key", description: "A brass key with the town hall crest. Unlocks the basement.", location: "town_hall", type: "physical", importance: "high", connects_to: ["basement_access"] },
        "electrical_schematic": { name: "Electrical Schematic", description: "Detailed map of the town's power grid. Someone has marked specific cutting points in red.", location: "basement", type: "document", importance: "critical", connects_to: ["sabotage", "planned_blackout"] },
        "old_news_clipping": { name: "Old News Clipping", description: "Article from 5 years ago: 'Town Businessman David Disappeared - Connection to Mayor?'", location: "basement", type: "document", importance: "high", connects_to: ["town_history", "motive"] },
        "shipping_manifest": { name: "Shipping Manifest", description: "Lists 'sensitive artifacts' being transported. Dates match the blackout night.", location: "harbor", type: "document", importance: "high", connects_to: ["theft", "conspiracy"] },
        "wet_footprints": { name: "Wet Footprints", description: "Fresh wet footprints leading from the dock to the warehouse. Size suggests Marcus or Thomas.", location: "harbor", type: "physical", importance: "medium", connects_to: ["harbor_activity"] },
        "rope_section": { name: "Rope Section", description: "A piece of specialized rope, same as used to tie down cargo.", location: "harbor", type: "physical", importance: "low", connects_to: ["cargo"] },
        "tool_marks": { name: "Tool Marks", description: "Fresh tool marks on the warehouse floor, suggesting heavy items were moved recently.", location: "warehouse", type: "physical", importance: "medium", connects_to: ["cargo_movement"] },
        "trapdoor_key": { name: "Trapdoor Key", description: "A small iron key. The trapdoor beneath the warehouse opens to an underground tunnel.", location: "warehouse", type: "physical", importance: "high", connects_to: ["escape_route", "tunnel"] },
        "crate_manifest": { name: "Crate Manifest", description: "List showing 'rare antiquities and artifacts from David's private collection' scheduled for transport.", location: "warehouse", type: "document", importance: "high", connects_to: ["theft", "david_collection"] },
        "sealed_letter_trace": { name: "Trace of Sealed Letter", description: "Wax seal impression on the desk. Matches Eleanor's signet ring.", location: "curiosity_shop", type: "physical", importance: "high", connects_to: ["eleanor_letter", "conspiracy"] },
        "book_on_local_history": { name: "Book on Local History", description: "A section on David's disappearance reveals he discovered that Eleanor was mismanaging town funds.", location: "curiosity_shop", type: "document", importance: "high", connects_to: ["motive", "david_case"] },
        "strange_symbol": { name: "Strange Symbol", description: "A symbol carved into one of the trinkets. Matches the crate insignia.", location: "curiosity_shop", type: "physical", importance: "medium", connects_to: ["artifact_origin"] }
    },

    truth: {
        blackout_cause: "Mayor Eleanor orchestrated it to cover the theft",
        culprit: "Mayor Eleanor and Marcus worked together",
        motive: "Eleanor needed to recover David's artifact collection to destroy evidence of her theft from 5 years ago",
        how_done: "Marcus cut the power using the schematic, creating chaos. Thomas and Captain Davies helped move the crates through the tunnel."
    }
};

let gameState = {
    currentLocation: "town_center",
    inventory: [],
    discoveredClues: [],
    npcStatements: {},
    contradictions: [],
    suspicionLevels: {},
    locationVisits: {},
    hintsUsed: 0,
    maxHints: 5,
    gameProgress: 0,
    solved: false
};

const HINTS = [
    "The storm wasn't severe enough to cause power failure. Look for evidence of sabotage.",
    "Follow the money. Who received payments from the mayor?",
    "A person disappeared 5 years ago. What does this have to do with today?",
    "The lighthouse key is a red herring. Focus on who moved the crates.",
    "Check for contradictions in witness statements. Someone is lying about their location."
];